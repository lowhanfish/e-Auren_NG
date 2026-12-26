from collections import deque
from time import monotonic

from app.core.exceptions import RateLimitException

JENDELA_DETIK = 300
GAGAL_PER_AKUN = 10
GAGAL_PER_ALAMAT = 60  # lebih longgar: satu kantor bisa memakai satu alamat internet

# Per proses. Jika backend dijalankan dengan beberapa worker, batasnya berlaku di tiap worker.
_gagal: dict[str, deque[float]] = {}


def _kunci(alamat: str, identifier: str) -> list[tuple[str, int]]:
    return [
        (f"akun:{alamat}:{identifier.strip().lower()}", GAGAL_PER_AKUN),
        (f"alamat:{alamat}", GAGAL_PER_ALAMAT),
    ]


def _bersihkan() -> None:
    batas = monotonic() - JENDELA_DETIK
    for kunci, waktu in list(_gagal.items()):
        while waktu and waktu[0] < batas:
            waktu.popleft()
        if not waktu:
            del _gagal[kunci]


def periksa_login(alamat: str, identifier: str) -> None:
    _bersihkan()
    if any(len(_gagal.get(k, ())) >= batas for k, batas in _kunci(alamat, identifier)):
        raise RateLimitException(
            message="Terlalu banyak percobaan masuk yang gagal. Coba lagi dalam 5 menit."
        )


def catat_login_gagal(alamat: str, identifier: str) -> None:
    for kunci, _ in _kunci(alamat, identifier):
        _gagal.setdefault(kunci, deque()).append(monotonic())


def kosongkan() -> None:
    _gagal.clear()
