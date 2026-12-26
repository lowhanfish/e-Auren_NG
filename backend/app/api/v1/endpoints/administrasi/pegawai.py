"""Pegawai Inspektorat dari SIMPEG (hanya baca) dan riwayat perubahan data e-Aurel."""

import json
import re
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel
from sqlalchemy import func, or_, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, get_db_simpeg, require_roles
from app.core.config import settings
from app.core.exceptions import AppException
from app.global_schemas.response import ApiListResponse, PaginationMeta
from app.models.eaurel.auth import UserAccess
from app.models.eaurel.riwayat import RiwayatAktivitas
from app.models.simpeg.biodata import (
    SimpegBiodata,
    SimpegGolongan,
    SimpegJabatan,
    SimpegUnitKerja,
)

router = APIRouter(prefix="/administrasi", tags=["Administrasi Pegawai & Riwayat"])

_IRBAN = {"I": 1, "II": 2, "III": 3, "IV": 4, "INVESTIGASI": 5}
_POLA_IRBAN = re.compile(r"(?:IRBAN|WILAYAH|BIDANG)\s+(INVESTIGASI|IV|I{1,3})\b")
# Banyak pegawai yang status hukumnya belum diisi di SIMPEG (0), termasuk yang masih bekerja
_AKTIF, _BELUM_DIISI = 1, 0


class PegawaiResponse(BaseModel):
    nip: str
    nama: str
    jabatan: str | None
    kelompok: str
    irban_id: str | None
    pangkat: str | None
    status_lengkap: bool
    peran: str | None


class RiwayatResponse(BaseModel):
    id: str
    waktu: datetime
    username: str
    nama: str | None
    aksi: str
    jenis: str
    objek_nama: str
    perubahan: dict[str, list]


def _kelompok(jabatan: str) -> str:
    if jabatan.startswith("AUDITOR"):
        return "Auditor"
    if jabatan.startswith("PPUPD"):
        return "PPUPD"
    if jabatan.startswith(("INSPEKTUR", "SEKRETARIS", "KASUBAG")):
        return "Struktural"
    return "Pendukung"


@router.get("/pegawai", response_model=ApiListResponse[PegawaiResponse])
async def list_pegawai(
    _: AuthenticatedUser = Depends(require_roles("superadmin", "admin_modul", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
    simpeg: AsyncSession | None = Depends(get_db_simpeg),
) -> ApiListResponse[PegawaiResponse]:
    if simpeg is None:
        raise AppException(
            status.HTTP_503_SERVICE_UNAVAILABLE, "Database SIMPEG belum dihubungkan."
        )
    stmt = (
        select(SimpegBiodata, SimpegJabatan.jabatan)
        .join(SimpegUnitKerja, SimpegBiodata.unit_kerja == SimpegUnitKerja.id)
        .outerjoin(SimpegJabatan, SimpegBiodata.jabatan == SimpegJabatan._id)
        .where(
            SimpegUnitKerja.instansi == settings.simpeg_instansi_id,
            SimpegBiodata.KEDUDUKAN_HUKUM_ID.in_((_AKTIF, _BELUM_DIISI)),
        )
        .order_by(SimpegBiodata.nama, SimpegBiodata.KEDUDUKAN_HUKUM_ID.desc())
    )
    try:
        rows = (await simpeg.execute(stmt)).all()
        golongan = (await simpeg.execute(select(SimpegGolongan))).scalars().all()
    except (SQLAlchemyError, OSError) as exc:
        raise AppException(
            status.HTTP_503_SERVICE_UNAVAILABLE, "Database SIMPEG tidak dapat dijangkau."
        ) from exc

    peran = dict(
        (
            await db.execute(
                select(UserAccess.nip, UserAccess.role).where(UserAccess.is_active.is_(True))
            )
        )
        .tuples()
        .all()
    )
    # biodata.gol berisi nomor baris golongan ("22") atau tulisan langsung ("III/a")
    pangkat: dict[str, str] = {}
    for g in golongan:
        kode = f"{g.gol}/{g.ruang}" if g.ruang else str(g.gol)
        pangkat[str(g.jns_golongan_id)] = pangkat[kode] = f"{g.pangkat} ({kode})"
    data: dict[str, PegawaiResponse] = {}
    for bio, jabatan in rows:
        if not bio.nip or bio.nip in data:
            continue
        kapital = (jabatan or "").upper()
        cocok = _POLA_IRBAN.search(kapital)
        nama = " ".join(filter(None, (bio.gelar_depan, bio.nama)))
        data[bio.nip] = PegawaiResponse(
            nip=bio.nip,
            nama=f"{nama}, {bio.gelar_belakang}" if bio.gelar_belakang else nama,
            jabatan=jabatan,
            kelompok=_kelompok(kapital),
            irban_id=f"irban-{_IRBAN[cocok[1]]}" if cocok else None,
            pangkat=pangkat.get(bio.gol or ""),
            status_lengkap=bio.KEDUDUKAN_HUKUM_ID == _AKTIF,
            peran=peran.get(bio.nip),
        )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar pegawai berhasil dimuat.",
        total=len(data),
        data=list(data.values()),
        meta=PaginationMeta(total=len(data), skip=0, limit=len(data)),
    )


@router.get("/riwayat", response_model=ApiListResponse[RiwayatResponse])
async def list_riwayat(
    q: str | None = Query(default=None, max_length=100),
    jenis: str | None = Query(default=None, max_length=60),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=25, ge=1, le=100),
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_modul")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[RiwayatResponse]:
    syarat = []
    # Administrator modul tidak melihat data pengawasan, termasuk lewat riwayatnya
    if user.role != "superadmin":
        syarat.append(RiwayatAktivitas.jenis == UserAccess.__tablename__)
    if jenis:
        syarat.append(RiwayatAktivitas.jenis == jenis)
    if q and (kunci := q.strip()):
        syarat.append(
            or_(
                RiwayatAktivitas.username.contains(kunci, autoescape=True),
                RiwayatAktivitas.nama.contains(kunci, autoescape=True),
                RiwayatAktivitas.objek_nama.contains(kunci, autoescape=True),
            )
        )
    total = (
        await db.execute(select(func.count()).select_from(RiwayatAktivitas).where(*syarat))
    ).scalar_one()
    rows = (
        await db.execute(
            select(RiwayatAktivitas)
            .where(*syarat)
            .order_by(RiwayatAktivitas.waktu.desc(), RiwayatAktivitas.id)
            .offset(skip)
            .limit(limit)
        )
    ).scalars()
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Riwayat perubahan berhasil dimuat.",
        total=total,
        data=[
            RiwayatResponse(
                id=r.id,
                # SQLite dan MySQL mengembalikan waktu UTC tanpa zona
                waktu=r.waktu.replace(tzinfo=UTC),
                username=r.username,
                nama=r.nama,
                aksi=r.aksi,
                jenis=r.jenis,
                objek_nama=r.objek_nama,
                perubahan=json.loads(r.perubahan_json),
            )
            for r in rows
        ],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )
