import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const out = process.argv[2]; const fr = JSON.parse(fs.readFileSync(process.argv[3]));
const ip = { pasta: process.env.PASTA || 'paw4/v056' };
const b = await bundle({ entryPoint: path.resolve('src/index.ts') });
const opt = { browserExecutable: '/usr/bin/google-chrome', chromiumOptions: { gl: 'angle' } };
const comp = await selectComposition({ serveUrl: b, id: 'Paw4', inputProps: ip, ...opt });
for (const f of fr) { await renderStill({ composition: comp, serveUrl: b, output: `${out}/f_${String(f).padStart(4,'0')}.jpg`, frame: f, imageFormat: 'jpeg', jpegQuality: 95, scale: 1, inputProps: ip, ...opt, timeoutInMilliseconds: 120000 }); }
console.log('fim', fr.length);
