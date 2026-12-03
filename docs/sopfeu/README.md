# SOPFEU introduction pages

Public HTML pages for the SOPFEU introduction package.

## URL

<https://ubc-fresh.github.io/fresh-fire-studio/sopfeu/>

## Source and output

- Markdown source: `docs/sopfeu/*.md`
- HTML template: `docs/sopfeu/template.html`
- Generated pages, CSS, PDFs and images: `portal/sopfeu/`
- The static exporter copies `portal/sopfeu/` to `public/sopfeu/`.

## Rebuild the HTML

```bash
cd /srv/shared-data/gep/ws4/fresh-fire
./docs/sopfeu/build.sh
python scripts/export_static.py
```

Requires `pandoc`.

The PDFs in `portal/sopfeu/files/` are generated separately from the same
Markdown source and committed to the portal. Rebuild them if the source changes.

## Editorial guardrails

The pages deliberately state that the suppression module is a research testbed,
not an operational prediction system; that fire-aware landscape optimisation and
suppression logistics optimisation are research directions; and that the 3D tree
layer is synthetic. Keep those limits visible.
