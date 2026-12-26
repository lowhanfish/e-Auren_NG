from fastapi import APIRouter, status

from app.api.v1.endpoints.administrasi.pegawai import router as pegawai_router
from app.api.v1.endpoints.administrasi.route import router as administrasi_router
from app.api.v1.endpoints.agenda_st.route import router as agenda_st_router
from app.api.v1.endpoints.audit_ai.route import router as audit_ai_router
from app.api.v1.endpoints.auth.route import router as auth_router
from app.api.v1.endpoints.internal.route import router as internal_router
from app.api.v1.endpoints.jdih.route import router as jdih_router
from app.api.v1.endpoints.pencegahan.route import router as pencegahan_router
from app.api.v1.endpoints.pengawasan_spj.route import router as pengawasan_spj_router
from app.api.v1.endpoints.perencanaan_kebutuhan.route import router as kebutuhan_router
from app.api.v1.endpoints.pkpt.route import router as pkpt_router
from app.api.v1.endpoints.publik.route import router as publik_router
from app.api.v1.endpoints.ringkasan.route import router as ringkasan_router
from app.api.v1.endpoints.simpel_desa.route import router as simpel_desa_router
from app.api.v1.endpoints.sipatuh.route import router as sipatuh_router
from app.core.config import settings
from app.global_schemas.response import ApiResponse

api_v1_router = APIRouter(prefix=settings.api_v1_prefix)


@api_v1_router.get("/health", response_model=ApiResponse[dict], tags=["Health"])
async def health_check() -> ApiResponse[dict]:
    return ApiResponse(
        statusCode=status.HTTP_200_OK,
        message="OK",
        data={
            "service": settings.app_name,
            "version": settings.app_version,
            "environment": settings.environment,
            "gemini_configured": bool(settings.gemini_api_key),
            "demo_auth_enabled": settings.allow_demo_auth and not settings.is_production,
        },
    )


api_v1_router.include_router(auth_router)
api_v1_router.include_router(pkpt_router)
api_v1_router.include_router(agenda_st_router)
api_v1_router.include_router(pengawasan_spj_router)
api_v1_router.include_router(audit_ai_router)
api_v1_router.include_router(jdih_router)
api_v1_router.include_router(simpel_desa_router)
api_v1_router.include_router(pencegahan_router)
api_v1_router.include_router(ringkasan_router)
api_v1_router.include_router(sipatuh_router)
api_v1_router.include_router(administrasi_router)
api_v1_router.include_router(pegawai_router)
api_v1_router.include_router(kebutuhan_router)
api_v1_router.include_router(publik_router)
api_v1_router.include_router(internal_router)
