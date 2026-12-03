#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SRC="$ROOT/docs/sopfeu"
OUT="$ROOT/portal/sopfeu"
TEMPLATE="$SRC/template.html"

if ! command -v pandoc >/dev/null 2>&1; then
  echo "pandoc is required" >&2
  exit 1
fi

build () {
  local src="$1" dst="$2"
  shift 2
  echo "HTML $dst"
  pandoc "$src" \
    -o "$OUT/$dst" \
    --standalone \
    --template="$TEMPLATE" \
    --resource-path="$SRC" \
    --email-obfuscation=none \
    "$@"
}

build "$SRC/note-fr.md" "note-fr.html" \
  --toc --toc-depth=2 \
  -M doc_type="Note d'introduction" \
  -M toc_label="Sommaire" \
  -M pdf_href="files/sopfeu-note-fr.pdf" \
  -M alt_href="note-en.html" \
  -M alt_label="English" \
  -M description="Note d'introduction sur FRESH Fire Studio et WS4 pour la SOPFEU."

build "$SRC/fiche-fr.md" "fiche-fr.html" \
  -M doc_type="Fiche de synthèse" \
  -M pdf_href="files/sopfeu-fiche-fr.pdf" \
  -M alt_href="one-pager-en.html" \
  -M alt_label="English" \
  -M description="Fiche d'une page sur FRESH Fire Studio et WS4 pour la SOPFEU."

build "$SRC/note-en.md" "note-en.html" \
  --toc --toc-depth=2 \
  -M doc_type="Introduction note" \
  -M toc_label="Contents" \
  -M pdf_href="files/sopfeu-note-en.pdf" \
  -M alt_href="note-fr.html" \
  -M alt_label="Français" \
  -M description="Introduction note on FRESH Fire Studio and WS4 for SOPFEU."

build "$SRC/one-pager-en.md" "one-pager-en.html" \
  -M doc_type="One-page summary" \
  -M pdf_href="files/sopfeu-one-pager-en.pdf" \
  -M alt_href="fiche-fr.html" \
  -M alt_label="Français" \
  -M description="One-page summary of FRESH Fire Studio and WS4 for SOPFEU."

echo "Built SOPFEU pages in $OUT"
