from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.endpoints.pkpt.schema import PkptCreate, PkptUpdate
from app.core.exceptions import NotFoundException
from app.models.eaurel.operational import PkptKegiatan
from app.services.crud_service import CRUDBase

pkpt_crud = CRUDBase(PkptKegiatan)


async def list_pkpt(
    db: AsyncSession,
    *,
    search: str | None = None,
    jenis: str | None = None,
    tahun: int | None = None,
    irban_id: str | None = None,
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
        filters.append(PkptKegiatan.irban_id == irban_id)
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


async def create_pkpt(
    db: AsyncSession, payload: PkptCreate, *, actor: str | None = None
) -> PkptKegiatan:
    data = payload.model_dump()
    data["created_by"] = actor
    data["updated_by"] = actor
    return await pkpt_crud.create(db, obj_in=data)


async def update_pkpt(
    db: AsyncSession, pkpt_id: str, payload: PkptUpdate, *, actor: str | None = None
) -> PkptKegiatan:
    item = await get_pkpt_or_404(db, pkpt_id)
    data = payload.model_dump(exclude_unset=True)
    data["updated_by"] = actor
    return await pkpt_crud.update(db, db_obj=item, obj_in=data)


async def delete_pkpt(db: AsyncSession, pkpt_id: str) -> None:
    item = await get_pkpt_or_404(db, pkpt_id)
    await pkpt_crud.remove(db, db_obj=item)
