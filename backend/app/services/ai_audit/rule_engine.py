from decimal import Decimal
from typing import Any


def run_rule_checks(
    *,
    nilai_pagu: Decimal = Decimal("0"),
    nilai_realisasi: Decimal = Decimal("0"),
    jumlah_kwitansi: int = 0,
    lampiran_wajib: list[str] | None = None,
    nomor_kwitansi_list: list[str] | None = None,
    teks_dokumen: str = "",
) -> list[dict[str, Any]]:
    """Deterministic Rule Engine executed before Gemini AI analysis."""
    findings: list[dict[str, Any]] = []

    if nilai_pagu > 0 and nilai_realisasi > nilai_pagu:
        selisih = float(nilai_realisasi - nilai_pagu)
        findings.append(
            {
                "kode": "RULE-001",
                "kategori": "Anggaran",
                "level": "tinggi",
                "pesan": f"Realisasi melebihi pagu sebesar Rp {selisih:,.0f}.",
            }
        )

    if nilai_realisasi > 0 and jumlah_kwitansi == 0:
        findings.append(
            {
                "kode": "RULE-002",
                "kategori": "Bukti Pengeluaran",
                "level": "tinggi",
                "pesan": "Terdapat nilai realisasi namun jumlah kwitansi tercatat 0.",
            }
        )

    if nomor_kwitansi_list:
        seen: set[str] = set()
        dups: set[str] = set()
        for raw in nomor_kwitansi_list:
            norm = raw.strip().upper()
            if not norm:
                continue
            if norm in seen:
                dups.add(norm)
            seen.add(norm)
        if dups:
            findings.append(
                {
                    "kode": "RULE-003",
                    "kategori": "Duplikasi",
                    "level": "tinggi",
                    "pesan": f"Terdeteksi duplikasi nomor kwitansi: {', '.join(sorted(dups))}.",
                }
            )

    if lampiran_wajib is not None:
        required = {"KAK", "SPJ", "SSP"}
        present = {item.strip().upper() for item in lampiran_wajib if item.strip()}
        missing = sorted(required - present)
        if missing:
            findings.append(
                {
                    "kode": "RULE-004",
                    "kategori": "Kelengkapan",
                    "level": "sedang",
                    "pesan": f"Lampiran wajib belum lengkap: {', '.join(missing)}.",
                }
            )

    if len(teks_dokumen.strip()) < 30:
        findings.append(
            {
                "kode": "RULE-005",
                "kategori": "Kualitas Dokumen",
                "level": "rendah",
                "pesan": "Isi dokumen/uraian terlalu singkat untuk telaah substantif otomatis.",
            }
        )

    return findings


def infer_risk_from_rules(rule_findings: list[dict[str, Any]]) -> str:
    levels = {f.get("level") for f in rule_findings}
    if "tinggi" in levels:
        return "tinggi"
    if "sedang" in levels:
        return "sedang"
    return "rendah"
