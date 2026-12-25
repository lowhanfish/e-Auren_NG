import json
import logging
from typing import Any

import httpx

from app.core.config import settings
from app.services.ai_audit.rule_engine import infer_risk_from_rules

logger = logging.getLogger(__name__)

_SYSTEM_INSTRUCTION = (
    "Anda adalah asisten audit awal Inspektorat Daerah Kabupaten Konawe Selatan "
    "yang bekerja berdasarkan kerangka Standar Audit Intern Pemerintah Indonesia (SAIPI). "
    "Berikan output JSON valid sesuai skema: ringkasan_dokumen (string), "
    "indikasi_risiko ('rendah'|'sedang'|'tinggi'), "
    "potensi_ketidaksesuaian (array of {uraian, rujukan, kategori}), "
    "saran_pengujian_lanjutan (array of string). "
    "Output hanya sebagai DRAFT_AI pendukung keputusan auditor manusia."
)


async def analyze_with_gemini_or_fallback(
    *,
    judul_dokumen: str,
    teks_dokumen: str,
    rule_findings: list[dict[str, Any]],
) -> tuple[str, dict[str, Any]]:
    """Run Direct Gemini Structured JSON if GEMINI_API_KEY is configured, else safe fallback."""
    if not settings.gemini_api_key:
        risk = infer_risk_from_rules(rule_findings)
        return (
            "RULE_ENGINE+FALLBACK",
            {
                "ringkasan_dokumen": (
                    f"Telaah awal deterministik untuk '{judul_dokumen}' menemukan "
                    f"{len(rule_findings)} catatan aturan. GEMINI_API_KEY belum dikonfigurasi, "
                    "sehingga analisis bahasa alami lanjutan menggunakan mode fallback lokal."
                ),
                "indikasi_risiko": risk,
                "potensi_ketidaksesuaian": [
                    {
                        "uraian": f["pesan"],
                        "rujukan": f["kode"],
                        "kategori": f["kategori"],
                    }
                    for f in rule_findings
                ],
                "saran_pengujian_lanjutan": [
                    "Verifikasi fisik bukti pembayaran asli dan kesesuaian tanggal transaksi.",
                    "Konfirmasi kelengkapan dokumen pertanggungjawaban bersama Bendahara/PPK.",
                ],
            },
        )

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent"
    )
    prompt = (
        f"Judul Dokumen: {judul_dokumen}\n"
        f"Temuan Rule Engine: {json.dumps(rule_findings, ensure_ascii=False)}\n"
        f"Cuplikan Dokumen:\n{teks_dokumen[:12000]}"
    )
    body = {
        "system_instruction": {"parts": [{"text": _SYSTEM_INSTRUCTION}]},
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                url, json=body, headers={"x-goog-api-key": settings.gemini_api_key}
            )
            resp.raise_for_status()
            data = resp.json()
            text = (
                data.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "{}")
            )
            parsed = json.loads(text)
            return "RULE_ENGINE+GEMINI", {
                "ringkasan_dokumen": str(parsed.get("ringkasan_dokumen", "")),
                "indikasi_risiko": str(
                    parsed.get("indikasi_risiko", infer_risk_from_rules(rule_findings))
                ).lower(),
                "potensi_ketidaksesuaian": list(parsed.get("potensi_ketidaksesuaian", [])),
                "saran_pengujian_lanjutan": list(parsed.get("saran_pengujian_lanjutan", [])),
            }
    except Exception as exc:
        logger.warning("Panggilan Gemini gagal, menggunakan fallback: %s", type(exc).__name__)
        risk = infer_risk_from_rules(rule_findings)
        return (
            "RULE_ENGINE+FALLBACK",
            {
                "ringkasan_dokumen": (
                    f"Analisis aturan lokal untuk '{judul_dokumen}' selesai "
                    f"({len(rule_findings)} catatan). Koneksi Gemini sedang tidak tersedia."
                ),
                "indikasi_risiko": risk,
                "potensi_ketidaksesuaian": [
                    {
                        "uraian": f["pesan"],
                        "rujukan": f["kode"],
                        "kategori": f["kategori"],
                    }
                    for f in rule_findings
                ],
                "saran_pengujian_lanjutan": [
                    "Ulangi analisis Gemini setelah konektivitas stabil atau lakukan reviu manual.",
                ],
            },
        )
