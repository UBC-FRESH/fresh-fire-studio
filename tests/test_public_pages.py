from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_case_pages_use_root_relative_assets_before_static_rewrite() -> None:
    source = (ROOT / "portal" / "app.py").read_text(encoding="utf-8")
    exporter = (ROOT / "scripts" / "export_static.py").read_text(encoding="utf-8")
    assert 'src="/static/analytics.js"' in source
    assert "url('/static/thumbs/{slug}.jpg')" in source
    assert "src=\"/static/\', \'src=\"static/" in exporter
    assert "url('/static/\", \"url('static/" in exporter


def test_methods_tables_are_horizontally_scrollable() -> None:
    source = (ROOT / "portal" / "science.html").read_text(encoding="utf-8")
    assert ".table-wrap{overflow-x:auto" in source
    assert source.count('<div class="table-wrap">') == 2
    assert source.count("</table></div>") == 2


def test_methods_page_reports_mortality_and_treatment_limits() -> None:
    source = (ROOT / "portal" / "science.html").read_text(encoding="utf-8")
    exported = (ROOT / "public" / "methods.html").read_text(encoding="utf-8")
    for page in (source, exported):
        assert "screening mortality probability" in page
        assert "FTM held-out datasets" in page
        assert "not BC-calibrated" in page
        assert "post-treatment FBP conversion" in page
        assert "Open FFS data" in page
        assert "Access Only" in page
        assert "BC VRI 2025 Rank 1" in page


def test_sofeu_alias_redirects_to_sopfeu() -> None:
    page = (ROOT / "portal" / "sofeu" / "index.html").read_text(encoding="utf-8")
    assert 'url=../sopfeu/' in page
    assert 'href="../sopfeu/"' in page


def test_frst422_portal_points_at_gavin_data() -> None:
    page = (ROOT / "portal" / "frst422" / "index.html").read_text(encoding="utf-8")
    script = (ROOT / "portal" / "frst422" / "app.js").read_text(encoding="utf-8")
    assert "Gavin Lake" in page
    assert "rolling-horizon" in page.lower()
    assert "data/gavin.js" in page
    assert "window.FRST422" in script
    assert "harvestable" in script
