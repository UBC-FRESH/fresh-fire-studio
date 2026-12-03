"""Build the compact Gavin Lake landscape used by the FRST 422 lecture portal.

Source: UBC-FRESH/femic-afrf-gavinlake-instance (public, CC BY 4.0).
The browser model uses the instance's per-track standing-volume curves, sampled
at integer ages, and a simplified block geometry for fast canvas rendering.

Usage:
    python scripts/build_frst422_dataset.py \
        --instance /srv/shared-data/gep/ws4/femic/external/femic-afrf-gavinlake-instance \
        --out portal/frst422/data/gavin.json
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
from shapely.geometry import mapping


def _curve_lookup(instance: Path) -> tuple[dict[int, np.ndarray], dict[int, int]]:
    """Return integer-age curves and a track-to-curve-index map."""
    features = pd.read_csv(instance / "data" / "legacy_gavinlake" / "tracks" / "H" / "features.csv")
    curves = pd.read_csv(instance / "data" / "legacy_gavinlake" / "tracks" / "H" / "curves.csv")

    track_curve = (
        features.loc[features["LABEL"] == "feature.yield.managed.total", ["TRACK", "CURVE"]]
        .drop_duplicates("TRACK")
        .set_index("TRACK")["CURVE"]
        .to_dict()
    )
    curve_ids = sorted({int(cid) for cid in track_curve.values()})
    curve_index = {cid: i for i, cid in enumerate(curve_ids)}

    ages = np.arange(0, 301)
    curves_out: list[list[float]] = []
    for cid in curve_ids:
        rows = curves.loc[curves["CURVE"] == cid].sort_values("X")
        y = np.interp(ages, rows["X"].to_numpy(), rows["Y"].to_numpy())
        curves_out.append([round(float(v), 2) for v in y])

    return {int(track): curve_index[int(cid)] for track, cid in track_curve.items()}, {
        "curves": curves_out,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--instance", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--simplify-m", type=float, default=10.0)
    args = parser.parse_args()

    instance = args.instance
    h = instance / "data" / "legacy_gavinlake" / "tracks" / "H"
    blocks = pd.read_csv(h / "blocks.csv")
    blocks["BLOCK"] = blocks["BLOCK"].astype(str)
    track_curve, curve_payload = _curve_lookup(instance)

    fragments = pd.read_csv(instance / "data" / "legacy_gavinlake" / "fragments.csv")
    fragments["BLOCK"] = fragments["BLOCK"].astype(str)
    block_meta = (
        blocks.merge(
            fragments[["BLOCK", "CONTCLAS", "BEC", "AREA_HA"]],
            on="BLOCK",
            how="left",
            suffixes=("", "_frag"),
        )
        .drop_duplicates("BLOCK")
        .set_index("BLOCK")
    )

    geometry = gpd.read_file(instance / "ws4" / "runtime" / "blocks.geojson")
    geometry["block_id"] = geometry["block_id"].astype(str)
    geometry = geometry.set_index("block_id")

    out_blocks: list[dict[str, object]] = []
    xs: list[float] = []
    ys: list[float] = []
    total_area = 0.0
    managed_area = 0.0
    initial_volume = 0.0

    for block_id, row in block_meta.iterrows():
        if block_id not in geometry.index:
            continue
        geom = geometry.loc[block_id].geometry
        if geom is None or geom.is_empty:
            continue
        simplified = geom.simplify(args.simplify_m, preserve_topology=True)
        if simplified.is_empty:
            simplified = geom
        polygon = mapping(simplified)
        if polygon["type"] != "Polygon":
            continue

        coords = [
            [round(float(x)), round(float(y))]
            for x, y in polygon["coordinates"][0]
        ]
        if len(coords) < 3:
            continue
        centroid = simplified.centroid
        cx, cy = round(float(centroid.x)), round(float(centroid.y))
        xs.extend([p[0] for p in coords])
        ys.extend([p[1] for p in coords])

        age = max(0, min(300, int(float(row.get("OFFSET", 0)))))
        managed = str(row.get("CONTCLAS", "N")).upper() == "C"
        track = int(row.get("TRACK", 1))
        curve_id = track_curve.get(track, 0)
        curve = curve_payload["curves"][curve_id]
        area = float(row.get("AREA", row.get("AREA_HA", 0.0)))
        volume = area * float(curve[age])
        total_area += area
        if managed:
            managed_area += area
        initial_volume += volume

        out_blocks.append(
            {
                "id": block_id,
                "a": round(area, 3),
                "age": age,
                "m": 1 if managed else 0,
                "c": curve_id,
                "bec": str(row.get("BEC", "")),
                "cx": cx,
                "cy": cy,
                "p": coords,
            }
        )

    payload = {
        "meta": {
            "title": "AFRF Gavin Lake block",
            "source": "UBC-FRESH/femic-afrf-gavinlake-instance",
            "licence": "CC BY 4.0 (derived); OGL-BC source data",
            "crs": "EPSG:3005",
            "period_years": 10,
            "horizon_years": 200,
            "min_harvest_age": 80,
            "blocks": len(out_blocks),
            "total_area_ha": round(total_area, 3),
            "managed_area_ha": round(managed_area, 3),
            "initial_volume_m3": round(initial_volume, 1),
            "initial_volume_managed_m3": round(
                sum(
                    b["a"] * curve_payload["curves"][int(b["c"])][int(b["age"])]
                    for b in out_blocks
                    if b["m"]
                ),
                1,
            ),
            "initial_age_mean": round(
                float(np.mean([b["age"] for b in out_blocks if b["m"]])), 1
            ),
            "bbox": [min(xs), min(ys), max(xs), max(ys)],
        },
        "curves": curve_payload["curves"],
        "blocks": out_blocks,
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    minified = json.dumps(payload, separators=(",", ":"))
    args.out.write_text(minified, encoding="utf-8")
    js_out = args.out.with_suffix(".js")
    js_out.write_text(
        "/* Generated by scripts/build_frst422_dataset.py. */\n"
        "window.GAVIN_DATA = " + minified + ";\n",
        encoding="utf-8",
    )
    print(
        json.dumps(
            {
                "out": str(args.out),
                "bytes": args.out.stat().st_size,
                "js_out": str(js_out),
                "js_bytes": js_out.stat().st_size,
                "blocks": len(out_blocks),
                "total_area_ha": round(total_area, 1),
                "managed_area_ha": round(managed_area, 1),
                "initial_volume_m3": round(initial_volume, 1),
            "initial_volume_managed_m3": round(
                sum(
                    b["a"] * curve_payload["curves"][int(b["c"])][int(b["age"])]
                    for b in out_blocks
                    if b["m"]
                ),
                1,
            ),
                "curves": len(curve_payload["curves"]),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
