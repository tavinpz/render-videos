import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
const out = process.argv[2]; const ts = process.argv.slice(3).map(Number);
const ip = { pasta: process.env.PASTA || 'paw4/v056' };
const b = await bundle({ entryPoint: path.resolve('src/index.ts') });
const opt = { browserExecutable: '/usr/bin/google-chrome', chromiumOptions: { gl: 'angle' } };
const comp = await selectComposition({ serveUrl: b, id: 'Paw4', inputProps: ip, ...opt });
for (const t of ts) { const f = Math.min(comp.durationInFrames - 1, Math.round(t * 30));
  await renderStill({ composition: comp, serveUrl: b, output: `${out}/s_${String(t).padStart(5,'0')}.jpg`, frame: f, imageFormat: 'jpeg', jpegQuality: 82, scale: 0.5, inputProps: ip, ...opt, timeoutInMilliseconds: 120000 });
  console.log('ok', t); }
