from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import EaurelBase
from app.db.transaction import commit_or_raise_unique_conflict


class CRUDBase[ModelType: EaurelBase]:
    """Generic async CRUD service for SQLAlchemy 2.x models (PEP 695 syntax)."""

    def __init__(self, model: type[ModelType]) -> None:
        self.model = model

    async def get(self, db: AsyncSession, id: Any) -> ModelType | None:
        result = await db.execute(select(self.model).where(self.model.id == id))
        return result.scalar_one_or_none()

    async def get_multi(
        self,
        db: AsyncSession,
        *,
        skip: int = 0,
        limit: int = 100,
    ) -> tuple[int, list[ModelType]]:
        count_result = await db.execute(select(func.count()).select_from(self.model))
        total = int(count_result.scalar_one() or 0)
        result = await db.execute(select(self.model).offset(skip).limit(limit))
        return total, list(result.scalars().all())

    async def create(
        self,
        db: AsyncSession,
        *,
        obj_in: dict[str, Any],
        conflict_message: str = "Data dengan atribut unik tersebut sudah ada.",
    ) -> ModelType:
        db_obj = self.model(**obj_in)
        db.add(db_obj)
        await commit_or_raise_unique_conflict(db, conflict_message=conflict_message)
        await db.refresh(db_obj)
        return db_obj

    async def update(
        self,
        db: AsyncSession,
        *,
        db_obj: ModelType,
        obj_in: dict[str, Any],
        conflict_message: str = "Data dengan atribut unik tersebut sudah ada.",
    ) -> ModelType:
        for field, value in obj_in.items():
            if hasattr(db_obj, field):
                setattr(db_obj, field, value)
        db.add(db_obj)
        await commit_or_raise_unique_conflict(db, conflict_message=conflict_message)
        await db.refresh(db_obj)
        return db_obj

    async def remove(self, db: AsyncSession, *, db_obj: ModelType) -> None:
        await db.delete(db_obj)
        await commit_or_raise_unique_conflict(db)
