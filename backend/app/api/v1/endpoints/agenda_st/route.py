import json
from datetime import date

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, pastikan_wilayah, require_roles, wilayah
from app.api.v1.endpoints.agenda_st.schema import AgendaStCreate, AgendaStResponse, AgendaStUpdate
from app.api.v1.endpoints.pkpt.service import pastikan_pkpt
from app.core.csrf import verify_csrf
from app.core.exceptions import UnprocessableEntityException
from app.global_schemas.response import ApiListResponse, ApiResponse, PaginationMeta
from app.models.eaurel.operational import AgendaSuratTugas
from app.services.crud_service import CRUDBase


def _cek_periode(mulai: date, selesai: date) -> None:
    if selesai < mulai:
        raise UnprocessableEntityException(
            message="Tanggal selesai tidak boleh sebelum tanggal mulai."
        )


router = APIRouter(prefix="/agenda-st", tags=["Agenda & Surat Tugas"])
agenda_crud = CRUDBase(AgendaSuratTugas)


@router.get("", response_model=ApiListResponse[AgendaStResponse])
async def list_agenda_st(
    status_filter: str | None = Query(default=None, alias="status"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    user: AuthenticatedUser = Depends(
        require_roles("superadmin", "admin_irban", "auditor", "bupati")
    ),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[AgendaStResponse]:
    stmt = select(AgendaSuratTugas)
    count_stmt = select(func.count()).select_from(AgendaSuratTugas)
    filters = []
    if status_filter:
        filters.append(AgendaSuratTugas.status == status_filter)
    if user.role in {"admin_irban", "auditor"} and user.irban_id:
        filters.append(AgendaSuratTugas.irban_id == user.irban_id)
    if filters:
        stmt = stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    rows = list(
        (
            await db.execute(
                stmt.order_by(AgendaSuratTugas.tanggal_st.desc()).offset(skip).limit(limit)
            )
        )
        .scalars()
        .all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Daftar Agenda & Surat Tugas berhasil dimuat.",
        total=total,
        data=[AgendaStResponse.from_orm_item(r) for r in rows],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )


@router.post(
    "",
    response_model=ApiResponse[AgendaStResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def create_agenda_st(
    payload: AgendaStCreate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[AgendaStResponse]:
    _cek_periode(payload.tanggal_mulai, payload.tanggal_selesai)
    await pastikan_pkpt(db, payload.pkpt_id, user)
    data = payload.model_dump(exclude={"susunan_tim"})
    data["susunan_tim_json"] = json.dumps(payload.susunan_tim, ensure_ascii=False)
    data["irban_id"] = wilayah(user) or payload.irban_id
    data["created_by"] = user.username
    data["updated_by"] = user.username
    item = await agenda_crud.create(
        db,
        obj_in=data,
        conflict_message=f"Nomor ST '{payload.nomor_st}' sudah terdaftar.",
    )
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Surat Tugas berhasil ditambahkan.",
        data=AgendaStResponse.from_orm_item(item),
    )


@router.put(
    "/{st_id}",
    response_model=ApiResponse[AgendaStResponse],
    dependencies=[Depends(verify_csrf)],
)
async def update_agenda_st(
    st_id: str,
    payload: AgendaStUpdate,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[AgendaStResponse]:
    item = pastikan_wilayah(await agenda_crud.get(db, st_id), user, "Surat Tugas tidak ditemukan.")
    _cek_periode(
        payload.tanggal_mulai or item.tanggal_mulai,
        payload.tanggal_selesai or item.tanggal_selesai,
    )
    if payload.pkpt_id != item.pkpt_id:
        await pastikan_pkpt(db, payload.pkpt_id, user)
    data = payload.model_dump(exclude_unset=True, exclude={"susunan_tim"})
    if payload.susunan_tim is not None:
        data["susunan_tim_json"] = json.dumps(payload.susunan_tim, ensure_ascii=False)
    if batas := wilayah(user):
        data["irban_id"] = batas
    data["updated_by"] = user.username
    updated = await agenda_crud.update(db, db_obj=item, obj_in=data)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Surat Tugas berhasil diperbarui.",
        data=AgendaStResponse.from_orm_item(updated),
    )


@router.delete(
    "/{st_id}",
    response_model=ApiResponse[dict],
    dependencies=[Depends(verify_csrf)],
)
async def delete_agenda_st(
    st_id: str,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[dict]:
    item = pastikan_wilayah(await agenda_crud.get(db, st_id), user, "Surat Tugas tidak ditemukan.")
    await agenda_crud.remove(db, db_obj=item)
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Surat Tugas berhasil dihapus.",
        data={"id": st_id, "deleted": True},
    )
