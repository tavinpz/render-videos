import { bundle } from '@remotion/bundler'; import { selectComposition, renderStill, openBrowser } from '@remotion/renderer'; import fs from 'fs';
const [,, modo, ...ids] = process.argv; const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: 'src/index.ts', publicDir: '/home/claude/qa_pub' }); const br = await openBrowser('chrome', { browserExecutable: exe, chromeMode: 'headless-shell' });
for (const id of ids) {
  if (modo === 'capa') { for (const v of ['a', 'b', 'c']) { const inputProps = { ep: id, v }; const c = await selectComposition({ serveUrl, id: 'TC3Thumb', inputProps, puppeteerInstance: br, browserExecutable: exe }); await renderStill({ composition: c, serveUrl, inputProps, output: `/home/claude/qa/${id}_${v}.png`, puppeteerInstance: br, browserExecutable: exe }); } console.log(id); continue; }
  const T = JSON.parse(fs.readFileSync(`/home/claude/qa_pub/tc/${id}/tempos.json`)); const inputProps = { pasta: `tc/${id}` }; const c = await selectComposition({ serveUrl, id: 'TC3Video', inputProps, puppeteerInstance: br, browserExecutable: exe }); fs.mkdirSync(`/home/claude/qa/${id}`, { recursive: true });
  let fr = modo === 'cenas' ? T.beats.map(b => Math.round((b.t + Math.min(b.d - 0.1, Math.max(1.0, b.d * 0.5))) * 30)) : modo.split(',').map(x => Math.round(parseFloat(x) * 30));
  let k = 0; const um = async () => { while (k < fr.length) { const i = k++; await renderStill({ composition: c, serveUrl, inputProps, frame: fr[i], scale: modo === 'cenas' ? 0.25 : 0.5, imageFormat: 'jpeg', jpegQuality: 80, output: `/home/claude/qa/${id}/${String(i).padStart(3, '0')}.jpg`, puppeteerInstance: br, browserExecutable: exe }); } }; await Promise.all([um(), um()]); console.log(id, fr.length);
}
await br.close({ silent: true }); process.exit(0);
