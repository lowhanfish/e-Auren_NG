import json
from decimal import Decimal
from typing import Any

from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthenticatedUser, get_db_eaurel, require_roles
from app.core.csrf import verify_csrf
from app.core.exceptions import NotFoundException
from app.global_schemas.response import ApiListResponse, ApiResponse, BaseDTO, PaginationMeta
from app.models.eaurel.operational import AuditAiHasil
from app.services.ai_audit.gemini_client import analyze_with_gemini_or_fallback
from app.services.ai_audit.rule_engine import run_rule_checks
from app.services.crud_service import CRUDBase

router = APIRouter(prefix="/audit-ai", tags=["Audit Awal Otomatis (Gemini Hybrid)"])
audit_ai_crud = CRUDBase(AuditAiHasil)


class AuditAiAnalyzeRequest(BaseModel):
    spj_id: str | None = None
    judul_dokumen: str = Field(..., min_length=3, max_length=255)
    teks_dokumen: str = Field(default="")
    nilai_pagu: Decimal = Field(default=Decimal("0"), ge=0)
    nilai_realisasi: Decimal = Field(default=Decimal("0"), ge=0)
    jumlah_kwitansi: int = Field(default=0, ge=0)
    lampiran_wajib: list[str] | None = None
    nomor_kwitansi_list: list[str] | None = None


class AuditAiReviewRequest(BaseModel):
    status_reviu: str = Field(
        ..., pattern=r"^(DITERIMA_AUDITOR|DITOLAK_AUDITOR|PERLU_KLARIFIKASI)$"
    )
    catatan_reviewer: str | None = None


class AuditAiResponse(BaseDTO):
    id: str
    spj_id: str | None = None
    judul_dokumen: str
    sumber_analisis: str
    ringkasan_dokumen: str
    indikasi_risiko: str
    rule_findings: list[dict[str, Any]]
    potensi_ketidaksesuaian: list[dict[str, Any]]
    saran_pengujian_lanjutan: list[str]
    status_reviu: str
    catatan_reviewer: str | None = None
    reviewed_by: str | None = None

    @classmethod
    def from_orm_item(cls, item: AuditAiHasil) -> "AuditAiResponse":
        return cls(
            id=item.id,
            spj_id=item.spj_id,
            judul_dokumen=item.judul_dokumen,
            sumber_analisis=item.sumber_analisis,
            ringkasan_dokumen=item.ringkasan_dokumen,
            indikasi_risiko=item.indikasi_risiko,
            rule_findings=json.loads(item.rule_findings_json or "[]"),
            potensi_ketidaksesuaian=json.loads(item.potensi_ketidaksesuaian_json or "[]"),
            saran_pengujian_lanjutan=json.loads(item.saran_pengujian_json or "[]"),
            status_reviu=item.status_reviu,
            catatan_reviewer=item.catatan_reviewer,
            reviewed_by=item.reviewed_by,
        )


@router.get("", response_model=ApiListResponse[AuditAiResponse])
async def list_audit_ai_results(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    _: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban", "auditor", "bupati")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiListResponse[AuditAiResponse]:
    total = int(
        (await db.execute(select(func.count()).select_from(AuditAiHasil))).scalar_one() or 0
    )
    rows = list(
        (
            await db.execute(
                select(AuditAiHasil)
                .order_by(AuditAiHasil.created_at.desc())
                .offset(skip)
                .limit(limit)
            )
        )
        .scalars()
        .all()
    )
    return ApiListResponse(
        statusCode=status.HTTP_200_OK,
        message="Riwayat analisis Audit Awal AI berhasil dimuat.",
        total=total,
        data=[AuditAiResponse.from_orm_item(r) for r in rows],
        meta=PaginationMeta(total=total, skip=skip, limit=limit),
    )


@router.post(
    "/analyze",
    response_model=ApiResponse[AuditAiResponse],
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf)],
)
async def analyze_document(
    payload: AuditAiAnalyzeRequest,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban", "auditor")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[AuditAiResponse]:
    rule_findings = run_rule_checks(
        nilai_pagu=payload.nilai_pagu,
        nilai_realisasi=payload.nilai_realisasi,
        jumlah_kwitansi=payload.jumlah_kwitansi,
        lampiran_wajib=payload.lampiran_wajib,
        nomor_kwitansi_list=payload.nomor_kwitansi_list,
        teks_dokumen=payload.teks_dokumen,
    )
    source, result = await analyze_with_gemini_or_fallback(
        judul_dokumen=payload.judul_dokumen,
        teks_dokumen=payload.teks_dokumen,
        rule_findings=rule_findings,
    )
    item = await audit_ai_crud.create(
        db,
        obj_in={
            "spj_id": payload.spj_id,
            "judul_dokumen": payload.judul_dokumen,
            "sumber_analisis": source,
            "ringkasan_dokumen": result["ringkasan_dokumen"],
            "indikasi_risiko": result["indikasi_risiko"],
            "rule_findings_json": json.dumps(rule_findings, ensure_ascii=False),
            "potensi_ketidaksesuaian_json": json.dumps(
                result["potensi_ketidaksesuaian"], ensure_ascii=False
            ),
            "saran_pengujian_json": json.dumps(
                result["saran_pengujian_lanjutan"], ensure_ascii=False
            ),
            "status_reviu": "DRAFT_AI",
            "created_by": user.username,
            "updated_by": user.username,
        },
    )
    return ApiResponse(
        statusCode=status.HTTP_201_CREATED,
        message="Analisis awal selesai (status DRAFT_AI — wajib direviu auditor).",
        data=AuditAiResponse.from_orm_item(item),
    )


@router.patch(
    "/{audit_id}/review",
    response_model=ApiResponse[AuditAiResponse],
    dependencies=[Depends(verify_csrf)],
)
async def review_ai_result(
    audit_id: str,
    payload: AuditAiReviewRequest,
    user: AuthenticatedUser = Depends(require_roles("superadmin", "admin_irban", "auditor")),
    db: AsyncSession = Depends(get_db_eaurel),
) -> ApiResponse[AuditAiResponse]:
    item = await audit_ai_crud.get(db, audit_id)
    if item is None:
        raise NotFoundException(message="Hasil analisis AI tidak ditemukan.")
    updated = await audit_ai_crud.update(
        db,
        db_obj=item,
        obj_in={
            "status_reviu": payload.status_reviu,
            "catatan_reviewer": payload.catatan_reviewer,
            "reviewed_by": user.username,
            "updated_by": user.username,
        },
    )
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="Status reviu auditor berhasil diperbarui.",
        data=AuditAiResponse.from_orm_item(updated),
    )
