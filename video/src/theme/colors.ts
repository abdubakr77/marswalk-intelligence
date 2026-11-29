// Brand palette (VISUAL_IDENTITY.md). Scenes use these tokens only.
export const COLORS = {
  deepRed: '#B42B21', // accents, Mars highlights, NO-GO
  orange: '#D85A2E', // route line, tags, CAUTION
  offWhite: '#E8F0F5', // primary text, route highlight, logo
  night: '#1B2330', // backgrounds, HUD panels
  goGreen: '#3FAE7A', // GO cells only
  // derived (tints of the palette, not new hues)
  nightDeep: '#10151D',
  panel: 'rgba(27, 35, 48, 0.70)', // HUD panels: night at 70 %
  stroke: 'rgba(232, 240, 245, 0.28)', // 1 px HUD strokes
  muted: 'rgba(232, 240, 245, 0.62)',
  haze: '#6B4A3A', // dust haze on the horizon (warm, desaturated)
} as const;

export const STATUS_COLORS = {
  G: COLORS.goGreen,
  C: COLORS.orange,
  R: COLORS.deepRed,
} as const;
