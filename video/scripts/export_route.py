"""Export the reference Balanced route for the MarsWalk60 video, using the
repository's own backend A* (backend/app/services/route_service.py).

Run from the repository root (needs numpy + rasterio):
    python video/scripts/export_route.py

Why W_t = 0.31893
----------------
The reference route in the screenshots was computed with weather applied, but
weather_intensity.parquet is git-ignored and not in the repo. A scan of W_t
(beta = 0.5, the backend default) shows that W_t = 0.31893 reproduces every
metric in the reference screenshots exactly:

    Balanced      7.81 km, 292 points, terrain 306.12 (mean 1.048),
                  optimization 8436.82 (mean 1.081)
    Fastest       7.71 km, terrain mean 1.059
    Conservative  8.02 km, terrain mean 1.034

So the exported path is the same A* path the app returned for the reference
request. The script asserts these values so a change in the backend is caught.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "backend"))

import rasterio  # noqa: E402

from app.core.terrain.geotiff import grid_to_map, load_terrain  # noqa: E402
from app.services.route_service import calculate_route  # noqa: E402

START = (4352341.66, 1092064.22)
GOAL = (4357303.71, 1097726.79)
W_T = 0.31893
BETA = 0.5
OUT = REPO / "video" / "src" / "data" / "route.json"

EXPECTED = {  # from the reference screenshots
    "fastest": {"distance_km": 7.71, "avg_terrain": 1.059},
    "balanced": {"distance_km": 7.81, "points": 292, "terrain": 306.12, "avg_terrain": 1.048,
                 "optimization": 8436.82, "avg_optimization": 1.081},
    "conservative": {"distance_km": 8.02, "avg_terrain": 1.034},
}


def main():
    t = load_terrain()
    tr = t["transform"]
    start = tuple(int(v) for v in rasterio.transform.rowcol(tr, *START))
    goal = tuple(int(v) for v in rasterio.transform.rowcol(tr, *GOAL))

    results = {}
    for mode in ("fastest", "balanced", "conservative"):
        r = calculate_route(
            t["terrain_cost"], t["blocked_mask"], start, goal, t["resolution"], mode,
            slope=t["slope"], reference_slope=t["reference_slope"], w_t=W_T, weather_beta=BETA,
        )
        results[mode] = r
        exp = EXPECTED[mode]
        assert round(r["distance_km"], 2) == exp["distance_km"], (mode, r["distance_km"])
        assert round(r["average_raw_terrain_cost"], 3) == exp["avg_terrain"], (mode, r["average_raw_terrain_cost"])
        print(mode, round(r["distance_km"], 3), "km", len(r["path"]), "points")

    b = results["balanced"]
    exp = EXPECTED["balanced"]
    assert len(b["path"]) == exp["points"]
    assert round(b["raw_terrain_cost"], 2) == exp["terrain"]
    assert round(b["optimization_cost"], 2) == exp["optimization"]
    assert round(b["average_optimization_cost"], 3) == exp["avg_optimization"]

    coords = [grid_to_map(r_, c_, tr) for r_, c_ in b["path"]]
    with rasterio.open(REPO / "data/processed/jezero/terrain/jezero_aoi_ctx_dem_20m.tif") as src:
        dem = src.read(1)
    elevations = [round(float(dem[r_, c_]), 2) for r_, c_ in b["path"]]
    data = {
        "source": "backend A* (route_service.calculate_route), Balanced, terrain weight 1.0, "
                  f"beta {BETA}, W_t {W_T} (fitted: reproduces all reference-screenshot metrics)",
        "start": {"x": START[0], "y": START[1], "cell": list(start)},
        "goal": {"x": GOAL[0], "y": GOAL[1], "cell": list(goal)},
        "grid": {"rows": 500, "cols": 500, "resolution_m": 20.0,
                 "min_x": 4350000.0, "max_x": 4360000.0, "min_y": 1090000.0, "max_y": 1100000.0},
        "cells": [[int(r_), int(c_)] for r_, c_ in b["path"]],
        "xy": [[round(float(x), 2), round(float(y), 2)] for x, y in coords],
        "elevation_m": elevations,
        "strategies": {
            m: {"distance_km": round(r["distance_km"], 2), "points": len(r["path"]),
                "avg_terrain_cost": round(r["average_raw_terrain_cost"], 3)}
            for m, r in results.items()
        },
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, separators=(",", ":")))
    print("wrote", OUT)


if __name__ == "__main__":
    main()
