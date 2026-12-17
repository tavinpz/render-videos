import {bundle} from '@remotion/bundler'; import {selectComposition,renderStill} from '@remotion/renderer'; import fs from 'fs';
const [,,pasta,out,...q]=process.argv; fs.mkdirSync(out,{recursive:true});
const serveUrl=process.env.BUNDLE||await bundle({entryPoint:'/home/claude/render-videos/src/index.ts'}); console.log('bundle',serveUrl);
const total=Math.ceil(JSON.parse(fs.readFileSync(`/home/claude/render-videos/public/${pasta}/tempos.json`)).total*30);
const inputProps={pasta,n:total}; const o={chromiumOptions:{gl:'swangle'},browserExecutable:'/usr/bin/google-chrome'};
const composition=await selectComposition({serveUrl,id:'BunkerEp',inputProps,...o});
for(const f of q) await renderStill({composition,serveUrl,inputProps,frame:Math.min(+f,total-1),output:`${out}/${String(f).padStart(6,'0')}.jpeg`,imageFormat:'jpeg',scale:0.5,...o});
