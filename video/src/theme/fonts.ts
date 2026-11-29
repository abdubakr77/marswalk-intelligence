// OFL fonts, served from public/assets/fonts and loaded before the first frame.
import {continueRender, delayRender, staticFile} from 'remotion';

export const FONTS = {
  display: '"Michroma", "Arial", sans-serif', // wide geometric display (OFL)
  mono: '"JetBrains Mono", "Courier New", monospace', // data and numbers (OFL)
  arabic: '"Noto Sans Arabic", sans-serif', // Arabic subtitles (OFL)
} as const;

const faces: Array<[string, string, string, string?]> = [
  ['Michroma', 'michroma-latin-400-normal.woff2', '400'],
  ['JetBrains Mono', 'jetbrains-mono-latin-400-normal.woff2', '400'],
  ['JetBrains Mono', 'jetbrains-mono-latin-500-normal.woff2', '500'],
  ['JetBrains Mono', 'jetbrains-mono-latin-700-normal.woff2', '700'],
  ['Noto Sans Arabic', 'noto-sans-arabic-arabic-400-normal.woff2', '400', 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC'],
  ['Noto Sans Arabic', 'noto-sans-arabic-arabic-600-normal.woff2', '600', 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC'],
  ['Noto Sans Arabic', 'noto-sans-arabic-latin-400-normal.woff2', '400', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
  ['Noto Sans Arabic', 'noto-sans-arabic-latin-600-normal.woff2', '600', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Loading fonts');
  Promise.all(
    faces.map(([family, file, weight, range]) => {
      const face = new FontFace(family, `url(${staticFile(`assets/fonts/${file}`)}) format('woff2')`, {
        weight,
        style: 'normal',
        ...(range ? {unicodeRange: range} : {}),
      });
      return face.load().then((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Font loading failed', err);
      continueRender(handle);
    });
};
