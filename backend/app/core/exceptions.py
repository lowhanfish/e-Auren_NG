from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class AppException(Exception):
    def __init__(
        self,
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        message: str = "Terjadi kesalahan pada server.",
        errors: Any = None,
    ) -> None:
        self.status_code = status_code
        self.message = message
        self.errors = errors
        super().__init__(self.message)


class BadRequestException(AppException):
    def __init__(self, message: str = "Permintaan tidak valid.", errors: Any = None) -> None:
        super().__init__(status.HTTP_400_BAD_REQUEST, message, errors)


class UnauthorizedException(AppException):
    def __init__(
        self, message: str = "Autentikasi diperlukan atau sesi telah berakhir.", errors: Any = None
    ) -> None:
        super().__init__(status.HTTP_401_UNAUTHORIZED, message, errors)


class ForbiddenException(AppException):
    def __init__(self, message: str = "Akses ditolak.", errors: Any = None) -> None:
        super().__init__(status.HTTP_403_FORBIDDEN, message, errors)


class NotFoundException(AppException):
    def __init__(self, message: str = "Data tidak ditemukan.", errors: Any = None) -> None:
        super().__init__(status.HTTP_404_NOT_FOUND, message, errors)


class ConflictException(AppException):
    def __init__(
        self, message: str = "Data sudah ada atau terjadi konflik.", errors: Any = None
    ) -> None:
        super().__init__(status.HTTP_409_CONFLICT, message, errors)


class RateLimitException(AppException):
    def __init__(
        self,
        message: str = "Terlalu banyak permintaan. Coba beberapa saat lagi.",
        errors: Any = None,
    ) -> None:
        super().__init__(status.HTTP_429_TOO_MANY_REQUESTS, message, errors)


class UnprocessableEntityException(AppException):
    def __init__(self, message: str = "Data tidak dapat diproses.", errors: Any = None) -> None:
        super().__init__(status.HTTP_422_UNPROCESSABLE_ENTITY, message, errors)


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def app_exception_handler(_: Request, exc: AppException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "statusCode": exc.status_code,
                "message": exc.message,
                "errors": exc.errors,
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        formatted = [
            {
                "field": ".".join(str(part) for part in err.get("loc", []) if part != "body"),
                "message": err.get("msg", "Invalid value"),
            }
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "success": False,
                "statusCode": status.HTTP_422_UNPROCESSABLE_ENTITY,
                "message": "Validasi input gagal.",
                "errors": formatted,
            },
        )
