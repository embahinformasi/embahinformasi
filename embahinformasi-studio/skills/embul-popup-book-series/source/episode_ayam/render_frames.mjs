// Persistent-page frame renderer. usage: node render_frames.mjs <fps> <rs> [probe]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const LIB = process.env.LIB || (process.env.HOME + '/lemo-opuscar');
const { chromium } = await import(pathToFileURL(LIB + '/node_modules/playwright-core/index.mjs').href);
const root=path.dirname(new URL(import.meta.url).pathname), FPS=+process.argv[2]||10, RS=process.argv[3]||'.4', PROBE=process.argv[4]==='probe';
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.gltf':'application/json','.bin':'application/octet-stream'};
http.createServer((q,r)=>{ let u=decodeURIComponent(q.url.split('?')[0]); if(u==='/')u='/index.html'; fs.readFile(path.join(root,u),(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':mime[path.extname(u)]||'application/octet-stream'}); r.end(d); }); }).listen(8770);
const T0=Date.now(); const log=(...a)=>{ const s=((Date.now()-T0)/1000).toFixed(0)+'s '+a.join(' '); console.log(s); fs.appendFileSync(root+'/render.log',s+'\n'); };
const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROME||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--font-render-hinting=none','--force-color-profile=srgb']});
const p=await b.newPage({viewport:{width:+(process.argv[5]||1080),height:Math.round((+(process.argv[5]||1080))*16/9)}}); p.setDefaultTimeout(900000);
p.on('pageerror',e=>log('PAGEERR',e.message.slice(0,200)));
await p.goto('http://localhost:8770/index.html?pk=.6&rs='+RS,{waitUntil:'commit',timeout:60000});
await p.waitForFunction('window.READY',null,{timeout:600000}); log('READY');
const N=Math.round(127.26*FPS);
const REDO = process.env.REDO ? JSON.parse(fs.readFileSync(process.env.REDO)) : null;
const times = REDO ? REDO.map(i=>[i,i/FPS]) : PROBE ? (process.env.PT||'8,24,60,100,110').split(',').map(Number).map(t=>[t*100,t]) : Array.from({length:N},(_,i)=>[i,i/FPS]);
for(const [i,t] of times){
  const f=`${root}/frames/f${String(i).padStart(5,'0')}.jpg`; if(!PROBE && !REDO && fs.existsSync(f)) continue;
  const a=Date.now(); await p.evaluate(t=>window.render(t),t);
  await p.screenshot({path:PROBE?`${root}/probe_${t}.jpg`:f,type:'jpeg',quality:92});
  log('frame',i,'t='+t.toFixed(2),((Date.now()-a)/1000).toFixed(1)+'s');
}
log('DONE'); await b.close(); process.exit(0);
