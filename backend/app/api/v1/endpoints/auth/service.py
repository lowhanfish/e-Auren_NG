import logging

from sqlalchemy import case, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.endpoints.auth.schema import UserProfileDTO
from app.core.config import settings
from app.core.exceptions import AppException, ForbiddenException, UnauthorizedException
from app.core.security import verify_password
from app.models.eaurel.auth import UserAccess
from app.models.egov.user import EgovUser
from app.models.simpeg.biodata import SimpegBiodata, SimpegInstansi, SimpegJabatan, SimpegUnitKerja

logger = logging.getLogger(__name__)


def _egov_belum_terhubung() -> AppException:
    """Jangan menyalahkan kata sandi bila akunnya memang tidak bisa diperiksa."""
    return AppException(
        503, "Database akun pegawai (EGOV) belum terhubung, jadi akun belum bisa diperiksa."
    )


# Development-only demo accounts so SSO UI can be tested before EGOV MySQL is connected.
_DEMO_ACCOUNTS: dict[str, dict] = {
    "inspektur": {
        "egov_user_id": "demo-inspektur",
        "username": "inspektur",
        "nama": "Dr. H. Inspektur Daerah, M.Si",
        "nip": "197501012000031001",
        "role": "superadmin",
        "irban_id": None,
        "jabatan": "Inspektur Daerah",
        "unit_kerja": "Inspektorat Daerah",
        "instansi": "Pemerintah Kabupaten Konawe Selatan",
    },
    "irban1": {
        "egov_user_id": "demo-irban1",
        "username": "irban1",
        "nama": "Irban I Wilayah Pemerintahan",
        "nip": "198203152006041002",
        "role": "admin_irban",
        "irban_id": "irban-1",
        "jabatan": "Inspektur Pembantu Wilayah I",
        "unit_kerja": "Irban Wilayah I",
        "instansi": "Pemerintah Kabupaten Konawe Selatan",
    },
    "auditor": {
        "egov_user_id": "demo-auditor",
        "username": "auditor",
        "nama": "Auditor Madya, S.E., M.Ak",
        "nip": "198807202011011003",
        "role": "auditor",
        "irban_id": "irban-2",
        "jabatan": "Auditor Ahli Madya",
        "unit_kerja": "Irban Wilayah II",
        "instansi": "Pemerintah Kabupaten Konawe Selatan",
    },
    "bupati": {
        "egov_user_id": "demo-bupati",
        "username": "bupati",
        "nama": "Irham Kalenggo, S.Sos., M.Si",
        "nip": None,
        "role": "bupati",
        "irban_id": None,
        "jabatan": "Bupati Konawe Selatan",
        "unit_kerja": "Pimpinan Daerah",
        "instansi": "Pemerintah Kabupaten Konawe Selatan",
    },
}


async def resolve_current_access(db: AsyncSession, user_id: str) -> dict[str, str | None]:
    """Peran dan wilayah terkini, supaya perubahan hak akses berlaku pada refresh berikutnya."""
    if any(user_id == demo["egov_user_id"] for demo in _DEMO_ACCOUNTS.values()):
        if settings.is_production or not settings.allow_demo_auth:
            raise UnauthorizedException(message="Akun demo tidak aktif.")
        return {}
    access = await db.get(UserAccess, user_id)
    if access is None or not access.is_active:
        raise UnauthorizedException(message="Akses Anda di e-Aurel sudah tidak aktif.")
    return {"role": access.role, "irban_id": access.irban_id}


async def _fetch_simpeg_profile(
    simpeg_session: AsyncSession | None, nip: str | None
) -> dict[str, str | None]:
    if simpeg_session is None or not nip:
        return {}
    try:
        stmt = (
            select(
                SimpegBiodata.nama,
                SimpegBiodata.gelar_depan,
                SimpegBiodata.gelar_belakang,
                SimpegUnitKerja.unit_kerja,
                SimpegInstansi.instansi,
                SimpegJabatan.jabatan,
            )
            .outerjoin(SimpegUnitKerja, SimpegBiodata.unit_kerja == SimpegUnitKerja.id)
            .outerjoin(SimpegInstansi, SimpegUnitKerja.instansi == SimpegInstansi.id)
            .outerjoin(SimpegJabatan, SimpegBiodata.jabatan == SimpegJabatan._id)
            .where(SimpegBiodata.nip == nip.strip())
            # Sebagian NIP tercatat ganda; dahulukan yang aktif dan lengkap, sama dengan SIPATUH
            .order_by(
                case((SimpegBiodata.KEDUDUKAN_HUKUM_ID == 1, 0), else_=1),
                case((SimpegBiodata.unit_kerja.is_(None), 1), else_=0),
                case((SimpegBiodata.jabatan.is_(None), 1), else_=0),
                SimpegBiodata.id,
            )
            .limit(1)
        )
        row = (await simpeg_session.execute(stmt)).first()
        if not row:
            return {}
        nama_base = " ".join(part for part in (row.gelar_depan, row.nama) if part).strip()
        nama_lengkap = f"{nama_base}, {row.gelar_belakang}" if row.gelar_belakang else nama_base
        return {
            "nama": nama_lengkap or row.nama,
            "unit_kerja": row.unit_kerja,
            "instansi": row.instansi,
            "jabatan": row.jabatan,
        }
    except Exception as exc:
        logger.warning("Gagal mengambil biodata SIMPEG untuk NIP %s: %s", nip, exc)
        return {}


async def resolve_current_identity(
    egov_session: AsyncSession | None, simpeg_session: AsyncSession | None, egov_user_id: str
) -> dict[str, str | None]:
    """Identitas terkini dari EGOV dan SIMPEG, supaya perubahan akun di sana ikut berlaku di sini.

    Bila EGOV sedang tidak terjangkau, sesi berjalan memakai identitas terakhirnya.
    """
    if egov_session is None:
        return {}
    if egov_user_id.startswith("demo-"):
        raise UnauthorizedException(message="Akun demo tidak aktif karena EGOV sudah terhubung.")
    try:
        stmt = select(EgovUser).where(EgovUser.id == egov_user_id).limit(1)
        akun = (await egov_session.execute(stmt)).scalar_one_or_none()
    except Exception as exc:
        logger.warning("EGOV tidak terjangkau saat memperbarui sesi: %s", exc)
        return {}
    if akun is None:
        raise UnauthorizedException(message="Akun Anda tidak lagi ditemukan di EGOV.")
    profil = await _fetch_simpeg_profile(simpeg_session, akun.nama_nip)
    identitas = {"username": akun.username, "nip": akun.nama_nip}
    return identitas | {k: profil[k] for k in ("nama", "jabatan", "unit_kerja") if profil.get(k)}


class AksesDitolakException(ForbiddenException):
    """Kata sandi benar, tetapi akunnya tidak punya hak akses di e-Aurel."""

    def __init__(self, message: str, akun: EgovUser) -> None:
        super().__init__(message)
        self.akun = akun


async def buka_akses(
    egov_user: EgovUser, eaurel_session: AsyncSession, simpeg_session: AsyncSession | None
) -> UserProfileDTO:
    """Profil pengguna bila akun EGOV-nya memang diberi hak akses di e-Aurel."""
    access_stmt = select(UserAccess).where(UserAccess.egov_user_id == str(egov_user.id))
    access = (await eaurel_session.execute(access_stmt)).scalar_one_or_none()
    if access is None:
        raise ForbiddenException(
            message="Akun EGOV Anda benar, tetapi belum diberi hak akses di e-Aurel. "
            "Hubungi admin Inspektorat."
        )
    if not access.is_active:
        raise ForbiddenException(
            message="Akun Anda dinonaktifkan di e-Aurel. Hubungi admin Inspektorat."
        )

    # Keterangan username di data hak akses mengikuti EGOV
    if (access.username, access.nip) != (egov_user.username, egov_user.nama_nip):
        access.username, access.nip = egov_user.username, egov_user.nama_nip
        await eaurel_session.commit()
        await eaurel_session.refresh(access)

    profile = await _fetch_simpeg_profile(simpeg_session, egov_user.nama_nip)
    return UserProfileDTO(
        id=access.id,
        egov_user_id=str(egov_user.id),
        username=egov_user.username,
        nama=profile.get("nama") or access.nama_display or egov_user.username,
        nip=egov_user.nama_nip,
        role=access.role,
        irban_id=access.irban_id,
        jabatan=profile.get("jabatan"),
        unit_kerja=profile.get("unit_kerja") or egov_user.unit_kerja,
        instansi=profile.get("instansi"),
    )


async def authenticate_user(
    *,
    identifier: str,
    password: str,
    eaurel_session: AsyncSession,
    egov_session: AsyncSession | None,
    simpeg_session: AsyncSession | None,
) -> tuple[UserProfileDTO, str]:
    key = identifier.strip().lower()

    # 1. Try real EGOV authentication when configured & reachable
    if egov_session is not None:
        try:
            egov_stmt = (
                select(EgovUser)
                .where(
                    or_(
                        EgovUser.username == identifier.strip(),
                        EgovUser.nama_nip == identifier.strip(),
                    )
                )
                .limit(5)
            )
            kandidat = (await egov_session.execute(egov_stmt)).scalars().all()
            if not kandidat:
                logger.info("Login EGOV: username/NIP tidak ditemukan")
            else:
                # Satu NIP bisa punya beberapa akun EGOV; yang dipakai adalah yang sandinya cocok.
                # EGOV menyimpan hash dari kata sandi tanpa spasi di ujung, sama dengan SIPATUH.
                egov_user = next(
                    (u for u in kandidat if verify_password(password.strip(), u.password or "")),
                    None,
                )
                if egov_user is None:
                    logger.info(
                        "Login EGOV ditolak: kata sandi tidak cocok untuk %s",
                        ", ".join(u.username for u in kandidat),
                    )
                    raise UnauthorizedException(message="Username/NIP atau kata sandi salah.")

                try:
                    return await buka_akses(egov_user, eaurel_session, simpeg_session), "egov"
                except ForbiddenException as exc:
                    raise AksesDitolakException(exc.message, egov_user) from exc
        except (UnauthorizedException, ForbiddenException):
            raise
        except Exception as exc:
            logger.warning("Koneksi EGOV tidak tersedia: %s", exc)
            raise _egov_belum_terhubung() from exc
        raise UnauthorizedException(message="Username/NIP atau kata sandi salah.")

    # 2. Akun demo hanya untuk pengembangan tanpa EGOV; begitu EGOV diatur, jalur ini tertutup
    if not settings.is_production and settings.allow_demo_auth and key in _DEMO_ACCOUNTS:
        demo = _DEMO_ACCOUNTS[key]
        return (
            UserProfileDTO(
                id=demo["egov_user_id"],
                egov_user_id=demo["egov_user_id"],
                username=demo["username"],
                nama=demo["nama"],
                nip=demo["nip"],
                role=demo["role"],
                irban_id=demo["irban_id"],
                jabatan=demo["jabatan"],
                unit_kerja=demo["unit_kerja"],
                instansi=demo["instansi"],
            ),
            "demo",
        )

    raise _egov_belum_terhubung()
