# TECHNICAL_ANALYSIS.md (v1.0)

Verified against the repository zip `marswalk-intelligence-main` (Hozaifa-777/marswalk-intelligence).

## 1. Architecture
- **Frontend:** React 19 + Vite. Leaflet (2D map) and three.js via react-three-fiber / drei (3D terrain).
- **Backend:** FastAPI, NumPy, pandas, rasterio, LightGBM, pyarrow, pydantic.
- **Deploy:** frontend on Vercel, backend on Render (sleeps when idle).
- **Key backend modules (verified in `backend/app`):**
  - `core/routing/astar.py`, `cost_function.py`, `route_modes.py`, `weather_cost.py`: A* routing and cost.
  - `core/terrain/geotiff.py`: DEM loading, slope, blocked mask.
  - `core/science/eva_model.py`, `consumables.py`: EVA duration, energy, oxygen.
  - `core/science/crism/loader.py`, `scoring.py`: CRISM science candidates.
  - `services/weather/*`: MEDA pipeline that produces W_t.
  - `ml/weather/model.py`, `features.py`: LightGBM forecast.
  - `api/route.py`, `mission.py`, `weather.py`, `terrain.py`, `science.py`: HTTP endpoints.

## 2. Routing (verified)
| Item | Value | Source |
|---|---|---|
| Grid | 500 x 500 cells at 20 m (10 x 10 km AOI) | README, EVA_WEATHER_ROUTING |
| Moves | 8-direction A* | README |
| Max walkable slope | **20 degrees** (cells above are blocked) | `geotiff.py`, `MAX_WALKABLE_SLOPE = 20.0` |
| Fastest | terrain_weight **0.2** | `route_modes.py` |
| Balanced | terrain_weight **1.0** | `route_modes.py` |
| Conservative | terrain_weight **2.0** (per README; not re-checked in code) | README |

## 3. Weather in routing (verified)
- Cost for each cell: `C(i) = T(i) * F(i) + P(i)`, with `F(i) = 1 + beta * W_t * s(i)`.
- `s(i) = clip(slope_i / reference_slope, 0, 1)`: flat ground is not affected.
- `P(i)` is **0 by default**.
- **Weather is a cost, not a hard constraint.** Only the slope mask blocks cells (`navigation_service.py`: `"weather_hard_constraints": "none"`).
- W_t is one regional value for the whole AOI, at the selected time, from the nearest valid record in the same sol within 1800 LMST seconds.
- If no valid record exists: route computed with weather off, `weather_status: "unavailable"`, `confidence: "reduced"`. W_t is never replaced with 0.

## 4. EVA model (verified)
- Speed: `v = v0 / (1 + k_t(C_t - 1)) / (1 + k_s * slope_pct)`, with k_t = 0.15, k_s = 0.02 (labelled "prototype constant, not validated").
- Power: Pandolf, Givoni & Goldman (1977).
- Mars gravity 3.71 m/s2 applied to load-support and grade terms only.
- Energy: 0.8598 kcal/h per W.
- Oxygen: 4.86 kcal per litre O2 (Zuntz-Schumburg table, RQ about 0.85).
- Defaults: v0 = 0.75 m/s, body 80 kg, suit 100 kg, payload 15 kg (user-set), suit capacity 8.5 h.
- Metabolic rate reported clamped to 100 to 500 kcal/h. Raw values are kept for totals.
- **Weather energy term = 0 W.** No supported model links W_t to metabolic cost.

## 5. Weather forecast (verified in UI, see screenshots)
- Hourly air and ground temperature, 1 to 7 sols, with 80% ranges.
- Hours classified GO / CAUTION / NO-GO; the route is fitted into the best GO window.
- Dashboard shows model performance against a naive baseline. Do not claim the model beats it everywhere.

## 6. Science layer (verified)
- 295 CRISM targets in the AOI, from product frt000047a3_07_brcarj_mtr3 (D2300 and BD1900_2 browse products).
- Targets are candidates, not mineral maps. The app says so in the Provenance panel.
- Science is evaluated after the route is returned. It does not change terrain cost or route search.

## 7. Known gaps and discrepancies
1. **Missing docs:** `docs/ARCHITECTURE.md`, `docs/SCIENTIFIC_LIMITATIONS.md`, `docs/DATA_PROVENANCE.md`, `docs/DEMO_GUIDE.md` are linked in the README but **not in the zip**. Claims that depend on them are marked unverified.
2. **Processed data not in the zip.** The DEM, CTX tiles and CRISM products are published separately (Kaggle `marswalk-processed-jezero`, CC0-1.0). The weather file `weather_intensity.parquet` is git-ignored.
3. **`venv/` folder** (Windows) is in the zip. Excluded from the handoff.
4. **Dataset version** is "Not provided" in the app. Present as a limitation.
5. **Route and science:** the reference route has no science targets within 500 m. A second route is needed for the science scene.
6. **Frontend `Logo.jsx`** exists in `frontend/src/components/ui/`. Not checked whether it contains any third-party logo. Do not use it in the video; use the team logo from `08_ASSETS_AND_DELIVERY/assets/brand/`.

## 8. Video implications
- Show **distance and GO window**, not the terrain cost number.
- Say "weather changes the route cost and the walking time" only. Never say it changes energy or oxygen.
- Say "slopes above 20 degrees are blocked in this prototype", not "astronaut safety limit".
