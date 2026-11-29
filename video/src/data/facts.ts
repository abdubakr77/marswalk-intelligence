// Every number shown on screen, with its source. Values come from
// 01_PROJECT_INTELLIGENCE/PROJECT_BRIEF.md (section 5) and the reference
// screenshots; the route geometry comes from the repo backend (route.json).
export const FACTS = {
  route: {
    strategy: 'Balanced',
    distanceKm: 7.81, // PROJECT_BRIEF §5, reproduced by video/scripts/export_route.py
    points: 292,
    gridM: 20, // 500 x 500 DEM at 20 m
    maxSlopeDeg: 20, // cells above are blocked (geotiff.py MAX_WALKABLE_SLOPE)
  },
  window: {sol: 241, start: '09:00', end: '13:00', hours: 3.1},
  now: {sol: 240, time: '22:36', status: 'NO-GO', reason: 'Sun below the daylight limit'},
  eva: {
    durationH: 3.09, // "Modeled" in the app
    suitTimePct: 36.4, // "Calculated" in the app
    oxygenL: 322, // "Calculated" in the app
  },
} as const;
