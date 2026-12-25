from typing import Any

from pydantic import BaseModel, ConfigDict


class BaseDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class PaginationMeta(BaseModel):
    total: int
    skip: int = 0
    limit: int = 50


class ApiResponse[T](BaseModel):
    success: bool = True
    statusCode: int = 200
    message: str = "OK"
    data: T
    meta: PaginationMeta | dict[str, Any] | None = None


class ApiListResponse[T](BaseModel):
    success: bool = True
    statusCode: int = 200
    message: str = "OK"
    total: int
    data: list[T]
    meta: PaginationMeta | None = None
