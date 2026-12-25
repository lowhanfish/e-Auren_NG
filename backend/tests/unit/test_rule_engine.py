from decimal import Decimal

from app.services.ai_audit.rule_engine import infer_risk_from_rules, run_rule_checks


def test_rule_engine_detects_over_budget_and_duplicate_receipts() -> None:
    findings = run_rule_checks(
        nilai_pagu=Decimal("10000000"),
        nilai_realisasi=Decimal("12500000"),
        jumlah_kwitansi=2,
        lampiran_wajib=["KAK", "SPJ"],
        nomor_kwitansi_list=["KW-01", "kw-01"],
        teks_dokumen="Dokumen SPJ kegiatan pengadaan alat tulis kantor triwulan II lengkap.",
    )
    codes = {f["kode"] for f in findings}
    assert "RULE-001" in codes
    assert "RULE-003" in codes
    assert "RULE-004" in codes
    assert infer_risk_from_rules(findings) == "tinggi"


def test_rule_engine_clean_document_is_low_risk() -> None:
    findings = run_rule_checks(
        nilai_pagu=Decimal("10000000"),
        nilai_realisasi=Decimal("9500000"),
        jumlah_kwitansi=3,
        lampiran_wajib=["KAK", "SPJ", "SSP"],
        nomor_kwitansi_list=["KW-01", "KW-02", "KW-03"],
        teks_dokumen="Laporan pertanggungjawaban lengkap beserta bukti transfer dan pajak daerah.",
    )
    assert findings == []
    assert infer_risk_from_rules(findings) == "rendah"
