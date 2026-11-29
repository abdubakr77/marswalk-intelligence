// Render preview stills of a composition at several frames (one bundle).
// Usage: node scripts/stills.mjs <compositionId> <outDir> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [, , id, outDir, ...frames] = process.argv;
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: process.env.MARSWALK_GL || 'angle'};
const browserExecutable = process.env.MARSWALK_BROWSER || null;
const composition = await selectComposition({serveUrl, id, chromiumOptions, browserExecutable});
for (const f of frames) {
  const t0 = Date.now();
  const output = path.join(outDir, `${id}-${String(f).padStart(4, '0')}.jpg`);
  await renderStill({composition, serveUrl, output, frame: Number(f), imageFormat: 'jpeg', jpegQuality: 88, chromiumOptions, browserExecutable, scale: Number(process.env.STILL_SCALE || 0.5)});
  console.log(`frame ${f} -> ${output} (${Date.now() - t0} ms)`);
}
