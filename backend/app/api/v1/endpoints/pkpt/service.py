from datetime import date

from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, pastikan_wilayah
from app.api.v1.endpoints.pkpt.schema import PkptCreate, PkptUpdate
from app.core.exceptions import NotFoundException
from app.db.base import generate_uuid
from app.models.eaurel.operational import (
    AgendaSuratTugas,
    KebutuhanPengawasan,
    PkptKegiatan,
    PkptRealisasi,
)
from app.services.crud_service import CRUDBase

pkpt_crud = CRUDBase(PkptKegiatan)


async def list_pkpt(
    db: AsyncSession,
    *,
    search: str | None = None,
    jenis: str | None = None,
    tahun: int | None = None,
    irban_id: str | None = None,
    dengan_bersama: bool = False,
    skip: int = 0,
    limit: int = 100,
) -> tuple[int, list[PkptKegiatan]]:
    stmt = select(PkptKegiatan)
    count_stmt = select(func.count()).select_from(PkptKegiatan)

    filters = []
    if tahun is not None:
        filters.append(PkptKegiatan.tahun == tahun)
    if jenis and jenis != "Semua":
        filters.append(PkptKegiatan.jenis == jenis)
    if irban_id:
        milik = PkptKegiatan.irban_id == irban_id
        filters.append(or_(milik, PkptKegiatan.irban_id.is_(None)) if dengan_bersama else milik)
    if search:
        q = f"%{search.strip()}%"
        filters.append(
            or_(
                PkptKegiatan.kegiatan.ilike(q),
                PkptKegiatan.objek.ilike(q),
                PkptKegiatan.pelaksana.ilike(q),
            )
        )

    if filters:
        stmt = stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = list(
        (await db.execute(stmt.order_by(PkptKegiatan.created_at.desc()).offset(skip).limit(limit)))
        .scalars()
        .all()
    )
    return total, rows


async def get_pkpt_or_404(db: AsyncSession, pkpt_id: str) -> PkptKegiatan:
    item = await pkpt_crud.get(db, pkpt_id)
    if item is None:
        raise NotFoundException(message="Kegiatan PKPT tidak ditemukan.")
    return item


async def pastikan_pkpt(db: AsyncSession, pkpt_id: str | None, user: AuthenticatedUser) -> None:
    """Rujukan PKPT dari modul lain harus ada dan terjangkau penggunanya."""
    if pkpt_id:
        item = await get_pkpt_or_404(db, pkpt_id)
        if item.irban_id:
            pastikan_wilayah(item, user, "Kegiatan PKPT tidak ditemukan.")


async def _catat_realisasi(
    db: AsyncSession, pkpt_id: str, realisasi: int, actor: str | None
) -> None:
    """Ikut transaksi pemanggil; perubahan kedua di hari yang sama menimpa yang pertama."""
    hari_ini = date.today()
    baris = (
        await db.execute(
            select(PkptRealisasi).where(
                PkptRealisasi.pkpt_id == pkpt_id, PkptRealisasi.tanggal == hari_ini
            )
        )
    ).scalar_one_or_none()
    if baris is None:
        baris = PkptRealisasi(pkpt_id=pkpt_id, tanggal=hari_ini, created_by=actor)
        db.add(baris)
    baris.realisasi = realisasi
    baris.updated_by = actor


async def create_pkpt(
    db: AsyncSession, payload: PkptCreate, *, actor: str | None = None
) -> PkptKegiatan:
    data = payload.model_dump()
    data["created_by"] = actor
    data["updated_by"] = actor
    data["id"] = generate_uuid()
    await _catat_realisasi(db, data["id"], payload.realisasi, actor)
    return await pkpt_crud.create(db, obj_in=data)


async def update_pkpt(
    db: AsyncSession, pkpt_id: str, payload: PkptUpdate, *, actor: str | None = None
) -> PkptKegiatan:
    item = await get_pkpt_or_404(db, pkpt_id)
    data = payload.model_dump(exclude_unset=True)
    data["updated_by"] = actor
    if data.get("realisasi") is not None and data["realisasi"] != item.realisasi:
        await _catat_realisasi(db, pkpt_id, data["realisasi"], actor)
    return await pkpt_crud.update(db, db_obj=item, obj_in=data)


async def delete_pkpt(db: AsyncSession, pkpt_id: str) -> None:
    item = await get_pkpt_or_404(db, pkpt_id)
    await db.execute(delete(PkptRealisasi).where(PkptRealisasi.pkpt_id == pkpt_id))
    # SQLite tidak menjalankan ON DELETE SET NULL; tanpa ini perujuknya tidak bisa diubah lagi
    for model in (AgendaSuratTugas, KebutuhanPengawasan):
        await db.execute(update(model).where(model.pkpt_id == pkpt_id).values(pkpt_id=None))
    await pkpt_crud.remove(db, db_obj=item)
