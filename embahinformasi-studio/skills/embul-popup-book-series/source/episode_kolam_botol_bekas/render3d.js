const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const http=require('http'),fs=require('fs');
const srv=http.createServer((q,r)=>{const p=__dirname+q.url.split('?')[0];if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.setHeader('content-type',p.endsWith('js')?'text/javascript':p.endsWith('html')?'text/html':'font/woff2');r.end(fs.readFileSync(p))}).listen(8766);
(async()=>{const T=Date.now(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
await p.goto('http://localhost:8766/i3.html');await p.waitForFunction('window.ready',null,{timeout:90000});
const [mode,...a]=process.argv.slice(2);
if(mode==='bench'){for(let i=0;i<14;i++){const s=Date.now();await p.evaluate(t=>render(t),30+i/10);console.log((Date.now()-s)/1000)}}else if(mode==='still'){for(const t of a){const s=Date.now();const d=await p.evaluate(t=>render(t),+t);fs.writeFileSync(`t_${t}.jpg`,Buffer.from(d,'base64'));console.log(t,(Date.now()-s)/1000)}}
else{fs.mkdirSync('fr',{recursive:true});const FPS=+a[0],N=Math.round(115*FPS);let f=0,n=0;for(;f<N&&Date.now()-T<280000;f++){const fn=`fr/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(fn))continue;const d=await p.evaluate(t=>render(t),f/FPS);fs.writeFileSync(fn,Buffer.from(d,'base64'));n++}console.log(f,'/',N,'new',n,((Date.now()-T)/1000))}
await b.close();srv.close()})();
