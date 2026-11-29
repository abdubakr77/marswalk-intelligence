"""Build the terrain assets for the MarsWalk60 video from the repo's processed
Jezero data (no raw rasters at render time).

Run from the repository root (needs numpy, rasterio, Pillow):
    python video/scripts/build_terrain_assets.py

Outputs (video/public/assets/data/):
  jezero-dem-500.f32   500 x 500 float32 elevation (m), row 0 = north, from
                       data/processed/jezero/terrain/jezero_aoi_ctx_dem_20m.tif
  jezero-dem-meta.json grid, bounds, min/max elevation
  jezero-ctx-2048.jpg  CTX orthomosaic (M20_JezeroCrater_CTXortho_mosaic_5m)
                       cropped to the AOI from the z7 tiles (5.002 m/px) and
                       resampled to 2048 x 2048 (4.88 m/px), with a linear
                       display stretch. Greyscale, as in CTX.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image

REPO = Path(__file__).resolve().parents[2]
DEM = REPO / "data/processed/jezero/terrain/jezero_aoi_ctx_dem_20m.tif"
TILES = REPO / "data/processed/jezero/tiles/ctx_ortho/7"
OUT = REPO / "video/public/assets/data"

# From tiles/ctx_ortho/openlayers.html (GDAL2Tiles raster profile, origin top-left)
ORIGIN_X, ORIGIN_Y = 4329192.10812596045, 1143347.42417499796
RES_Z7 = 5.00206468110262659
TILE = 256
AOI = (4350000.0, 1090000.0, 4360000.0, 1100000.0)  # min_x, min_y, max_x, max_y
OUT_PX = 2048


def build_dem():
    with rasterio.open(DEM) as src:
        a = src.read(1).astype(np.float32)
        assert a.shape == (500, 500)
        assert np.isfinite(a).all()
        b = src.bounds
    (OUT / "jezero-dem-500.f32").write_bytes(a.astype("<f4").tobytes())
    meta = {
        "rows": 500, "cols": 500, "resolution_m": 20.0,
        "min_x": round(b.left, 3), "max_x": round(b.right, 3),
        "min_y": round(b.bottom, 3), "max_y": round(b.top, 3),
        "min_elevation_m": float(a.min()), "max_elevation_m": float(a.max()),
        "source": "data/processed/jezero/terrain/jezero_aoi_ctx_dem_20m.tif (M20_JezeroCrater_CTXDEM_20m)",
    }
    (OUT / "jezero-dem-meta.json").write_text(json.dumps(meta, indent=1))
    print("DEM", meta["min_elevation_m"], meta["max_elevation_m"])


def build_ctx():
    min_x, min_y, max_x, max_y = AOI
    # pixel window in the z7 global pixel grid
    px0 = (min_x - ORIGIN_X) / RES_Z7
    px1 = (max_x - ORIGIN_X) / RES_Z7
    py0 = (ORIGIN_Y - max_y) / RES_Z7
    py1 = (ORIGIN_Y - min_y) / RES_Z7
    tx0, tx1 = int(px0 // TILE), int(px1 // TILE)
    ty0, ty1 = int(py0 // TILE), int(py1 // TILE)
    w = (tx1 - tx0 + 1) * TILE
    h = (ty1 - ty0 + 1) * TILE
    canvas = np.zeros((h, w), np.uint8)
    alpha = np.zeros((h, w), np.uint8)
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            f = TILES / str(tx) / f"{ty}.png"
            if not f.exists():
                continue
            im = np.array(Image.open(f).convert("LA"))
            ox, oy = (tx - tx0) * TILE, (ty - ty0) * TILE
            canvas[oy:oy + TILE, ox:ox + TILE] = im[..., 0]
            alpha[oy:oy + TILE, ox:ox + TILE] = im[..., 1]
    # crop exactly to the AOI (sub-pixel box) and resample
    box = (px0 - tx0 * TILE, py0 - ty0 * TILE, px1 - tx0 * TILE, py1 - ty0 * TILE)
    img = Image.fromarray(canvas, "L").resize((OUT_PX, OUT_PX), Image.LANCZOS, box=box)
    a = Image.fromarray(alpha, "L").resize((OUT_PX, OUT_PX), Image.BILINEAR, box=box)
    cov = np.array(a) > 200
    print("CTX coverage inside AOI:", round(cov.mean() * 100, 2), "%")
    # Display stretch (as for CTX browse products): map the 1st-99.5th
    # percentile to 8-235. Brightness only; no pixel is moved or invented.
    arr = np.array(img).astype(np.float32)
    lo, hi = np.percentile(arr, [1, 99.5])
    arr = np.clip((arr - lo) / (hi - lo), 0, 1) * (235 - 8) + 8
    print("display stretch", round(float(lo), 1), round(float(hi), 1))
    Image.fromarray(arr.round().astype(np.uint8), "L").save(OUT / "jezero-ctx-2048.jpg", quality=92)
    print("CTX window tiles x", tx0, tx1, "y", ty0, ty1)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    build_dem()
    build_ctx()
