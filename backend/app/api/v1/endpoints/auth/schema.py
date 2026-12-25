from pydantic import BaseModel, Field

from app.global_schemas.response import BaseDTO


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=1, max_length=100, description="NIP atau Username EGOV")
    password: str = Field(..., min_length=1, max_length=128)


class UserProfileDTO(BaseDTO):
    id: str
    egov_user_id: str
    username: str
    nama: str
    nip: str | None = None
    role: str
    irban_id: str | None = None
    jabatan: str | None = None
    unit_kerja: str | None = None
    instansi: str | None = None


class AuthSessionResponse(BaseModel):
    user: UserProfileDTO
    csrf_token: str | None = None
    mode: str = "egov"
