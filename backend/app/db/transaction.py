from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import BadRequestException, ConflictException


async def commit_or_raise_unique_conflict(
    session: AsyncSession,
    conflict_message: str = "Data dengan atribut unik tersebut sudah ada.",
) -> None:
    try:
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        msg = str(exc).lower()
        if "duplicate entry" in msg or "1062" in msg or "unique constraint" in msg:
            raise ConflictException(message=conflict_message) from exc
        raise BadRequestException(message="Pelanggaran constraint integritas database.") from exc
    except Exception:
        await session.rollback()
        raise
