"""Pencatatan otomatis setiap perubahan data e-Aurel.

Dipasang pada sesi database, bukan di tiap endpoint, supaya modul baru ikut tercatat.
Baris riwayat masuk transaksi yang sama: perubahan yang gagal disimpan tidak tercatat.
"""

import json
from contextvars import ContextVar
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import event, inspect
from sqlalchemy.orm import Session

from app.db.base import EaurelBase, OperationalBaseMixin, generate_uuid
from app.models.eaurel.operational import PkptRealisasi
from app.models.eaurel.riwayat import RiwayatAktivitas

pelaku: ContextVar[tuple[str, str] | None] = ContextVar("pelaku", default=None)

# PkptRealisasi sendiri sudah berupa riwayat
_DILEWATI = (RiwayatAktivitas, PkptRealisasi)
_KOLOM_TEKNIS = {"id", "created_at", "updated_at", "created_by", "updated_by", "angka_json"}
_KOLOM_NAMA = (
    "kegiatan",
    "nomor_st",
    "nomor_spj",
    "nomor_peraturan",
    "desa",
    "uraian",
    "judul_dokumen",
    "username",
)
_MAKS_NILAI = 200


def _nilai(isi: Any) -> Any:
    if isinstance(isi, Decimal):
        return float(isi)
    if isinstance(isi, date | datetime):
        return isi.isoformat()
    return isi[:_MAKS_NILAI] if isinstance(isi, str) else isi


def _nama(obj: Any) -> str:
    if triwulan := getattr(obj, "triwulan", None):
        return f"Triwulan {triwulan} tahun {obj.tahun}"
    return next((str(n) for k in _KOLOM_NAMA if (n := getattr(obj, k, None))), obj.id)[:255]


def _perubahan(obj: Any) -> dict[str, list[Any]]:
    hasil = {}
    for kolom in inspect(obj).mapper.column_attrs:
        if kolom.key in _KOLOM_TEKNIS:
            continue
        riwayat = inspect(obj).attrs[kolom.key].history
        if not riwayat.has_changes():
            continue
        lama = _nilai(riwayat.deleted[0]) if riwayat.deleted else None
        baru = _nilai(riwayat.added[0]) if riwayat.added else None
        if lama != baru:
            hasil[kolom.key] = [lama, baru]
    return hasil


@event.listens_for(Session, "before_flush")
def _catat(session: Session, *_: Any) -> None:
    def tercatat(obj: Any) -> bool:
        return (
            isinstance(obj, EaurelBase)
            and isinstance(obj, OperationalBaseMixin)
            and not isinstance(obj, _DILEWATI)
        )

    baris: list[tuple[str, Any, dict[str, list[Any]]]] = []
    for obj in filter(tercatat, session.new):
        obj.id = obj.id or generate_uuid()
        baris.append(("Tambah", obj, {}))
    for obj in filter(tercatat, session.dirty):
        if beda := _perubahan(obj):
            baris.append(("Ubah", obj, beda))
    baris += [("Hapus", obj, {}) for obj in filter(tercatat, session.deleted)]

    for aksi, obj, beda in baris:
        username, nama = pelaku.get() or (obj.updated_by or "sistem", None)
        session.add(
            RiwayatAktivitas(
                username=username,
                nama=nama,
                aksi=aksi,
                jenis=obj.__tablename__,
                objek_id=obj.id,
                objek_nama=_nama(obj),
                perubahan_json=json.dumps(beda, ensure_ascii=False),
            )
        )
