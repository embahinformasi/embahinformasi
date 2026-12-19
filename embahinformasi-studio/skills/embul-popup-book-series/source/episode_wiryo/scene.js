import * as A from './art.js';
import { drawProp } from './props_cameo.js';
import { cv, finishCut, sh, paperFill, blob, rr } from './engine/paper.js';
import { TAU, clamp, lerp, seg, ss, back, mulberry } from './engine/lib.js';
const W=1080,H=1920,G=1330;
const C=A.CAST;
C.mbah={skin:'#cf9a72',skinS:'#b47d57',hair:'#e6e2da',hairS:'#bdb8ae',top:'#6f7f5a',topS:'#55643f',bottom:'#7a2f36',bottomS:'#5a2027',bottom2:'#d8b98a',shoe:'#4a3a30',body:'sarong',hat:'crop',mustache:true,old:true};
C.cucu={skin:'#d9a176',skinS:'#c0855a',hair:'#2a1a12',hairS:'#150c08',top:'#5b6b8c',topS:'#414f6b',bottom:'#6b4a33',bottomS:'#503524',shoe:'#2b2b2b',body:'shirt',hat:'crop',tuft:true};
C.dudutB={...C.dudut,shoe:C.dudut.skin};
const PCT={embah:.94,embul:.85,dudut:.62,dudutB:.62,anakL:.76,anakP:.76,ibuAnti:1,pakRT:1,pria:1,bapak:.96,ibu:.95,gemuk:.96,inah:.95,mbah:.97,cucu:1.01};
const cache=new Map();
function sprite(who,p){
  const k=who+JSON.stringify(p,(n,v)=>typeof v==='number'?Math.round(v*12)/12:v);
  let s=cache.get(k); if(s)return s;
  const t=cv(A.PW,A.PH);A.drawPerson(t.getContext('2d'),C[who],p);
  const c=cv(A.PW+40,A.PH+40);c.getContext('2d').drawImage(t,20,20);
  s=finishCut(c,11,{grain:true});
  if(cache.size>260)cache.delete(cache.keys().next().value);
  cache.set(k,s);return s;
}
let x;
function who(name,px,T,o={}){
  const t=Math.floor(T*10)/10;
  const p=A.pose(o.pose||'berdiri',t,C[name],o.dir||1,o.face||null);
  const sc=.8*(PCT[name]||1)*(o.s||1), y=o.y??G, pop=o.delay!=null?back(seg(o.local,o.delay,o.delay+.45)):1;
  if(pop<=0)return;
  x.save();x.fillStyle='rgba(50,30,20,.22)';x.beginPath();x.ellipse(px,y+4,150*sc,28*sc,0,0,TAU);x.fill();
  x.translate(px,y);x.scale(sc,sc*pop*(1+.008*Math.sin(T*2.4+px)));
  x.drawImage(sprite(name,p),-(A.PADX+330),-(A.PADT+892));x.restore();
}
// ---------- scenery
function cut(w,h,draw,b=12){const c=cv(w+60,h+60),g=c.getContext('2d');g.translate(30,30);draw(g);return finishCut(c,b,{});}
const put=(c,px,py,k=1,rot=0)=>{if(k<=0)return;x.save();x.translate(px,py);x.rotate(rot);x.scale(1,k);x.shadowColor='rgba(40,25,15,.28)';x.shadowBlur=18;x.shadowOffsetY=10;x.drawImage(c,-c.width/2,-c.height+30);x.restore();};
const poly=(g,pts,col,lw=5)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();sh(g,col,lw);};
const house=(roof,wall)=>cut(330,300,g=>{rr(g,30,120,270,180,8);sh(g,wall,5);poly(g,[[0,135],[165,0],[330,135]],roof);rr(g,135,190,70,110,6);sh(g,'#7a4a2a',5);for(const a of[55,235]){rr(g,a,170,55,55,6);sh(g,'#ffe9a0',5);}});
const tree=(col,h=420)=>cut(260,h,g=>{rr(g,108,h-200,44,200,14);sh(g,'#8a5a33',5);for(const[a,b,r]of[[130,100,100],[70,180,70],[190,180,70],[130,180,85]]){blob(g,a,b,r,r,.06,a);sh(g,col,5);}});
const hill=(col,h,seed)=>cut(1160,h,g=>{const R=mulberry(seed);g.beginPath();g.moveTo(0,h);g.lineTo(0,h*.5);for(let i=0;i<4;i++)g.quadraticCurveTo(i*290+145,h*(R()*.5-.15),i*290+290,h*(.3+R()*.3));g.lineTo(1160,h);g.closePath();sh(g,col,5);});
const bridge=cut(1040,330,g=>{g.beginPath();g.moveTo(0,250);g.quadraticCurveTo(520,100,1040,250);g.lineTo(1040,320);g.quadraticCurveTo(520,180,0,320);g.closePath();sh(g,'#a8713f',6);for(let i=0;i<=8;i++){const u=i/8,px=20+u*1000,py=250-300*u*(1-u);rr(g,px-12,py-120,24,130,8);sh(g,'#8a5a33',5);}g.beginPath();g.moveTo(20,140);g.quadraticCurveTo(520,-10,1020,140);g.lineWidth=20;g.strokeStyle='#6a4222';g.stroke();for(let i=1;i<20;i++){const u=i/20;g.beginPath();g.moveTo(u*1040,252-300*u*(1-u));g.lineTo(u*1040,315-280*u*(1-u));g.lineWidth=4;g.stroke();}});
const H1=house('#c4502d','#f4e2c0'),H2=house('#2f7f8a','#f8d9a8'),H3=house('#7a56c2','#f2ecd8'),T1=tree('#5fae5a'),T2=tree('#3f8f5a',360),TN=tree('#24465a'),
 HL=hill('#8fcf7a',330,3),HL2=hill('#67b06a',250,9),HN=hill('#2e4f68',330,3),HN2=hill('#243f52',250,9),HD=hill('#d9c49a',330,3),GR=hill('#7dbf62',130,21),GRN=hill('#2b4a44',130,21),GRS=hill('#c7ae84',130,21),
 CL=cut(280,140,g=>{for(const[a,b,r]of[[70,90,55],[140,70,70],[210,92,52]]){blob(g,a,b,r,r*.8,.04,a);sh(g,'#fff',0);}rr(g,50,90,190,50,25);sh(g,'#fff',0);}),
 SUN=cut(220,220,g=>{blob(g,110,110,100,100,.03,2);sh(g,'#ffcc33',6);}),
 MOON=cut(200,200,g=>{blob(g,100,100,90,90,.02,4);sh(g,'#fff2c2',5);for(const[a,b,r]of[[70,70,18],[125,120,24]]){blob(g,a,b,r,r,.05,a);sh(g,'#e8d89a',0);}});
const skies={pagi:['#ffd9a0','#bfe6f2'],siang:['#8fd0f0','#e8f6e8'],malam:['#0f1b3d','#35507a'],sore:['#f7a35c','#ffe1a8'],memori:['#cbbd9e','#efe6d0']};
function backdrop(mood,L,o={}){
  const g=x.createLinearGradient(0,0,0,G);g.addColorStop(0,skies[mood][0]);g.addColorStop(1,skies[mood][1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  const night=mood==='malam',mem=mood==='memori',rise=(d)=>back(seg(L,d,d+.6));
  if(night){const R=mulberry(5);x.fillStyle='#fff';for(let i=0;i<70;i++){const a=R()*W,b=R()*700,r=1.5+R()*3;x.globalAlpha=.4+.6*Math.abs(Math.sin(L*2+i));x.beginPath();x.arc(a,b,r,0,TAU);x.fill();}x.globalAlpha=1;put(MOON,860,460);}
  else{if(!mem)put(SUN,870,460,1,0);put(CL,220+Math.sin(L*.3)*40,480);put(CL,640-Math.sin(L*.2)*50,340);}
  put(night?HN:mem?HD:HL,540,1130,rise(0));
  if(!o.bare){put(night?TN:T2,90,1140,rise(.15));put(night?TN:T1,1000,1150,rise(.25));}
  if(o.village){put(H1,230,1140,rise(.2));put(H3,560,1100,rise(.35));put(H2,870,1150,rise(.3));}
  put(night?HN2:mem?HD:HL2,540,1240,rise(.1));
  x.fillStyle=night?'#22393a':mem?'#c7ae84':'#8cc96a';x.fillRect(0,1215,W,H-1215);
  if(o.bridge){x.fillStyle=night?'#1d3f63':mem?'#b6a888':'#5fb4d6';x.fillRect(0,1150,W,200);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=6;for(let i=0;i<9;i++){const a=(i*197+L*40)%W,b=1180+(i*53)%150;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+35,b-12,a+70,b);x.stroke();}
    put(bridge,540,o.by??1270,rise(.2));x.fillStyle=night?'#2b4a44':mem?'#c7ae84':'#8cc96a';x.fillRect(0,1290,W,H);}
}
function front(mood){put(mood==='malam'?GRN:mood==='memori'?GRS:GR,540,1610);x.fillStyle=mood==='malam'?'#2b4a44':mood==='memori'?'#c7ae84':'#7dbf62';x.fillRect(0,1590,W,H-1590);}
function text(str,px,py,size,col='#fff3d0',o={}){x.save();x.font=`${o.w||700} ${size}px Fredoka`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(o.stroke!==0){x.lineWidth=o.stroke||size*.2;x.strokeStyle=o.sc||'#3a2418';x.strokeText(str,px,py);}x.fillStyle=col;x.fillText(str,px,py);x.restore();}
function lines(str,size,max){x.font=`700 ${size}px Fredoka`;const out=[];let l='';for(const w of str.split(' ')){const n=l?l+' '+w:w;if(x.measureText(n).width>max&&l){out.push(l);l=w;}else l=n;}out.push(l);return out;}
const paper=(w,h,col='#fdf3d8')=>cut(w,h,g=>{rr(g,0,0,w,h,14);sh(g,col,5);},8);
const scribble=paper(250,300),PL=paper(820,620),TAG=paper(760,130,'#fff3d0');
function env(px,py,s,rot){x.save();x.translate(px,py);x.rotate(rot);x.scale(s,s);x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=10;rr(x,-70,-45,140,90,8);sh(x,'#fdf1cf',5);poly(x,[[-70,-45],[0,10],[70,-45]],'#f3dfae');blob(x,0,10,16,16,.1,3);sh(x,'#c0392b',4);x.restore();}
function scrawl(px,py,w,rows,seed){x.save();x.strokeStyle='#5a3a78';x.lineWidth=6;x.lineCap='round';for(let r=0;r<rows;r++){x.beginPath();const y=py+r*44;x.moveTo(px,y);for(let i=1;i<=w/10;i++)x.lineTo(px+i*10,y+Math.sin(i*1.9+r*2+seed)*9);x.stroke();}x.restore();}
function lantern(px,py,on,T){x.save();if(on){const f=1+.06*Math.sin(T*13)+.04*Math.sin(T*23),g=x.createRadialGradient(px,py,10,px,py,300*f);g.addColorStop(0,'rgba(255,200,80,.85)');g.addColorStop(1,'rgba(255,180,60,0)');x.fillStyle=g;x.fillRect(px-340,py-340,680,680);}
  rr(x,px-8,py+40,16,190,6);sh(x,'#5a3a28',5);rr(x,px-42,py-48,84,96,18);sh(x,on?'#ffd95e':'#7d8490',7);poly(x,[[px-54,py-46],[px,py-92],[px+54,py-46]],'#8a3a28');rr(x,px-50,py+44,100,18,8);sh(x,'#8a3a28',5);x.restore();}
function box(px,py,s=1,open=true){x.save();x.translate(px,py);x.scale(s,s);if(open){poly(x,[[-90,-60],[-70,-135],[110,-135],[90,-60]],'#8a5a33');env(-20,-75,.75,-.2);env(40,-70,.7,.25);}rr(x,-90,-60,180,120,10);sh(x,'#a8713f',6);for(const a of[-55,55]){rr(x,a-9,-60,18,120,4);sh(x,'#6a4222',4);}rr(x,-18,-22,36,36,6);sh(x,'#f2c14e',5);x.restore();}
function zoom(cx,cy,z,fn){x.save();x.translate(cx,cy);x.scale(z,z);x.translate(-cx,-cy);fn();x.restore();}
function letterCard(T,L,title,body,shown,sign){
  const k=back(seg(L,.05,.55));put(PL,540,1180,k);if(L<.3)return;
  text(title,540,645,46,'#8a5a33',{stroke:0});
  x.font='700 66px Fredoka';const ls=lines(body,66,700);let n=Math.floor(body.length*shown);
  ls.forEach((l,i)=>{const part=l.slice(0,Math.max(0,n));n-=l.length+1;text(part,540,760+i*92,66,'#4a2a68',{stroke:0});});
  if(sign)text(sign,700,1120,48,'#8a5a33',{stroke:0});
}
// ---------- shots
const S=[];const shot=(t,mood,fn)=>S.push({t,mood,fn});
shot(0,'pagi',(T,L)=>{backdrop('pagi',L,{village:1});
  who('bapak',170,T,{pose:'bingung',y:1300,s:.9});who('ibu',910,T,{pose:'bingung',dir:-1,y:1300,s:.9});
  who('pria',390,T,{pose:'garukKepala',y:1350});who('inah',690,T,{pose:'tutupMulut',y:1350});who('anakL',545,T,{face:'penasaran',y:1420});
  [[200,1430],[420,1480],[700,1450],[900,1500],[560,1540]].forEach(([a,b],i)=>{const u=ss(seg(T,.2+i*.18,1+i*.18));env(a,lerp(200,b,u),.95,(1-u)*5+(i-2)*.12);});
  front('pagi');
  if(T<4.6){const k=back(seg(T,0,.5))*(1-seg(T,4.3,4.6));x.save();x.translate(540,570);x.scale(k,k);rr(x,-500,-300,1000,600,40);sh(x,'#fff3d0',10,'#8a3a28');
    ['SELURUH WARGA','MENDAPAT SURAT','YANG SAMA DARI','ORANG YANG SUDAH','LAMA MENINGGAL!'].forEach((l,i)=>text(l,0,-210+i*105,i==4?92:80,i==4?'#d6322a':'#3a2418',{stroke:0}));x.restore();
    if(T>1.0&&T<4.4){const m=back(seg(T,1.1,1.6))*(1-ss(seg(T,4.1,4.4)));who('embah',780,T,{pose:'berdiri',face:'penasaran',y:285+(1-back(seg(T,1,1.6)))*-200,s:.5});drawProp(x,'kacaPembesar',640+Math.sin(T*1.7)*170,740+Math.sin(T*3)*18,{s:.5*m,rot:-.5+Math.sin(T*1.7)*.12,anchor:'c'});}}
});
shot(5.55,'siang',(T,L)=>{backdrop('siang',L,{village:1,bare:1});
  [[270,720,-.1],[810,740,.09],[540,910,-.03]].forEach(([a,b,r],i)=>{const k=back(seg(L,i*.35,i*.35+.5));x.save();x.translate(a,b);x.rotate(r);x.scale(k*1.25,k*1.25);x.drawImage(scribble,-scribble.width/2,-scribble.height/2);scrawl(-95,-100,190,5,1);x.restore();});
  if(L>2){text('TULISANNYA SAMA!',540,440,84,'#ff5a4a');}
  front('siang');who('embul',220,T,{pose:'berpikirDagu',y:1470,s:.9});who('dudut',850,T,{face:'penasaran',y:1470,s:.9});});
shot(9.8,'memori',(T,L)=>{backdrop('memori',L,{bare:1});
  const k=back(seg(L,0,.6));x.save();x.translate(540,900);x.scale(k,k);rr(x,-300,-400,600,760,30);sh(x,'#8a6a42',8);rr(x,-260,-360,520,680,16);sh(x,'#efe2c2',6);x.beginPath();x.rect(-260,-360,520,680);x.clip();x.filter='sepia(.75)';who('mbah',0,T,{face:'lembut',y:560,s:1.55});x.filter='none';x.restore();
  put(TAG,540,1350,back(seg(L,.6,1.1)));if(L>.8)text('MBAH WIRYO',540,1286,76,'#5a3417',{stroke:0});
  if(T>13.3){const p=back(seg(T,13.3,13.8));x.save();x.translate(540,440);x.scale(p,p);text('† 7 TAHUN LALU',0,0,88,'#fff3d0');x.restore();}
  front('memori');});
shot(16.75,'pagi',(T,L)=>{backdrop('pagi',L,{village:1});
  zoom(540,1100,1+L*.035,()=>{who('ibuAnti',180,T,{face:'takut',pose:'tutupMulut'});who('gemuk',890,T,{pose:'gemetar'});who('bapak',400,T,{face:'kaget',y:1290,s:.93});who('ibu',660,T,{pose:'gemetar',y:1290,s:.93});who('anakP',300,T,{face:'takut',y:1430});who('dudut',760,T,{pose:'lompatKaget',y:1430});env(540,1370,1.3,-.15);});
  front('pagi');});
shot(19.8,'malam',(T,L)=>{backdrop('malam',L,{bridge:1});x.fillStyle='rgba(8,10,30,.55)';x.fillRect(0,0,W,H);
  letterCard(T,L,'✉ ISI SURAT ✉','“Malam Jumat, datanglah ke jembatan tua. Ada janji yang belum kalian tepati.”',seg(T,22.2,27.2),T>26.4?'— Mbah Wiryo':null);
  front('malam');});
shot(27.95,'siang',(T,L)=>{backdrop('siang',L,{village:1});
  if(T<32.2){who('pakRT',540,T,{pose:'menunjuk',face:'serius',s:1.12});who('ibu',150,T,{face:'cemas',y:1300,s:.85});who('pria',930,T,{face:'cemas',y:1300,s:.85});
    const k=back(seg(T,29.6,30));x.save();x.translate(540,520);x.scale(k,k);rr(x,-330,-90,660,180,30);sh(x,'#d6322a',10,'#fff3d0');text('DILARANG!',0,6,110);x.restore();}
  else{const u=seg(T,32.2,35.5);zoom(540,1150,1.1+u*.12,()=>{who('embul',390,T,{pose:'berpikirDagu',face:'penasaran',s:1.15});who('dudut',720,T,{pose:'intip',dir:-1,s:1.15});});if(T>33.4){text('?',250,620+Math.sin(T*5)*15,170,'#ffd23f');text('?',830,560-Math.sin(T*5)*15,210,'#ffd23f');}}
  front('siang');});
shot(35.4,'malam',(T,L)=>{const u=ss(seg(T,37,44));zoom(820,1050,1+u*.3,()=>{backdrop('malam',L,{bridge:1});lantern(850,1000,T>37.4,T);});front('malam');
  if(T<37)text('MALAM JUMAT...',540,650,100,'#ffe27a');});
shot(44.4,'malam',(T,L)=>{backdrop('malam',L,{bridge:1});lantern(930,1000,1,T);const u=ss(seg(T,44.8,49.5)),w=T<49.5;
  who('embul',lerp(60,330,u),T,{pose:w?'jalan':'berdiri',face:T>49.5?'kaget':'penasaran'});who('dudut',lerp(-90,150,u),T,{pose:w?'jalan':'gemetar',face:'takut'});
  if(T>47.4){who('cucu',760,T,{face:'netral',local:T-47.4,delay:0});box(760,1170,1.05,T>51);}
  front('malam');});
shot(52.7,'malam',(T,L)=>{backdrop('malam',L,{bridge:1});lantern(130,1000,1,T);
  zoom(600,1150,1.08,()=>{who('cucu',640,T,{face:T<56.5?'lembut':'berpikir',s:1.1});box(640,1180,1.15,true);who('embul',260,T,{face:'kaget',y:1380});who('dudut',940,T,{face:'penasaran',y:1390});});
  if(T<56.3){put(TAG,540,640,back(seg(L,.4,.9)));if(L>.6)text('CUCU MBAH WIRYO',540,576,66,'#5a3417',{stroke:0});}
  if(T>57){for(let i=0;i<14;i++){const u=(T*.35+i/14)%1;env(640+Math.sin(i*2.4)*520*Math.sqrt(u),1100-u*800,.7,Math.sin(T*2+i));}}
  front('malam');});
shot(61.2,'memori',(T,L)=>{backdrop('memori',L,{bridge:1});
  who('mbah',540,T,{pose:T<65?'melambai':'menunjuk',face:'semangat'});who('bapak',210,T,{pose:'tepuk',face:'semangat',y:1360});who('pria',870,T,{pose:'jalan',y:1350});who('gemuk',230,T,{pose:'jalan',face:'senang',y:1470,s:.85});who('ibu',850,T,{face:'senang',y:1470,s:.85});
  for(let i=0;i<3;i++){const u=ss(seg((T*.6+i/3)%1,0,1));x.save();x.translate(150+u*780,920-Math.sin(u*Math.PI)*120);x.rotate(u*3);rr(x,-80,-16,160,32,6);sh(x,'#b9884f',5);x.restore();}
  text('7 TAHUN LALU',540,480,96);front('memori');});
shot(69.2,'memori',(T,L)=>{backdrop('memori',L,{bridge:1});
  const gone=ss(seg(T,73.2,74.6));x.globalAlpha=1-gone*.85;who('mbah',540,T,{pose:T<71.3?'berdiri':'duduk',face:T<71.3?'bangga':'sedih'});x.globalAlpha=1;
  if(T>71.3&&T<73.4)text('sakit...',760,760,70,'#fff3d0');
  if(T>73.3){x.fillStyle=`rgba(60,45,30,${.3*gone})`;x.fillRect(0,0,W,H);poly(x,[[540,1340],[450,1490],[630,1490]],'#e9d9a0');rr(x,380,1485,320,30,14);sh(x,'#8a6a42',5);text('Syukuran yang tertunda',540,520,70);}
  for(let i=0;i<12;i++){const u=(T*.12+i/12)%1;x.save();x.translate((i*173)%1080+Math.sin(T+i)*40,200+u*1200);x.rotate(T+i);blob(x,0,0,22,11,.1,i);sh(x,'#a89068',3);x.restore();}
  front('memori');});
shot(76.15,'siang',(T,L)=>{backdrop('siang',L,{bridge:1});
  who('cucu',540,T,{pose:T<81?'melambai':'berdiri',face:'senang'});
  [['pakRT',190,1360],['ibuAnti',900,1360],['gemuk',350,1270],['inah',740,1270],['embul',370,1470],['dudut',720,1470],['pria',80,1270],['bapak',1010,1270]].forEach(([n,a,b],i)=>who(n,a,T,{face:T>82.8?'senang':'lembut',y:b,s:.88,local:T-76.2,delay:1+i*.3}));
  front('siang');if(T>81.3)text('TEPATI JANJI LAMA!',540,520,86,'#ffd23f');});
shot(85.4,'sore',(T,L)=>{backdrop('sore',L,{bridge:1});
  zoom(540,1100,1+seg(T,89.8,94)*.18,()=>{who('pakRT',470,T,{face:T<89.8?'netral':'kaget',s:1.15});box(760,1280,1.3,true);who('cucu',920,T,{face:'penasaran',y:1300,s:.9});who('ibu',130,T,{face:'penasaran',y:1300,s:.9});
    if(T>89.8){const u=back(seg(T,89.8,90.4));env(lerp(760,540,u),lerp(1220,590,u),2.2*u,-.08);if(T>91.8)text('✨',690,600,90,'#fff',{stroke:0});}});
  if(T>86.2&&T<89.8){const e=back(seg(T,86.2,86.8))*(1-ss(seg(T,89.4,89.8)));x.save();x.translate(560,1535);x.scale(e,e);x.translate(-560,-1535);drawProp(x,'bangku',560,1538,{s:.5});who('embah',560,T,{pose:'duduk',face:'serius',y:1520,s:.62});drawProp(x,'laptop',560,1405,{s:.5,rot:Math.PI,anchor:'c'});x.restore();}
  if(T>91.8)text('SURAT TERAKHIR',540,450,90,'#fff3d0');front('sore');});
shot(94.1,'sore',(T,L)=>{backdrop('sore',L,{bridge:1});x.fillStyle='rgba(90,40,10,.3)';x.fillRect(0,0,W,H);
  letterCard(T,L,'Surat Terakhir','“Terima kasih sudah menjaga jembatan ini. Kalau suatu hari aku sudah tidak ada, jangan biarkan jalan yang menyatukan kita menjadi terlupakan.”',seg(T,94.5,102.6),null);
  x.globalAlpha=.75;x.filter='sepia(.8)';who('mbah',190,T,{face:'lembut',y:1620,s:.85});x.filter='none';x.globalAlpha=1;front('sore');});
shot(103.4,'siang',(T,L)=>{backdrop('siang',L,{bridge:1});
  if(T<108){who('pakRT',200,T,{face:T<105.3?'sedih':'semangat'});const work=T>105.3;
    [['pria',420,1300],['gemuk',880,1310],['cucu',660,1360],['embul',300,1460],['inah',950,1470],['dudut',720,1480]].forEach(([n,a,b],i)=>{who(n,a,T,{pose:work?'jalan':'menunduk',face:work?'senang':'sedih',y:b,s:.9});
      if(work&&i<3){x.save();x.translate(a+95,b-250);x.rotate(Math.sin(T*9+i)*.6-.3);rr(x,-8,0,16,110,6);sh(x,'#8a5a33',4);rr(x,-35,-22,70,34,6);sh(x,'#8d949e',4);x.restore();}});
    if(work)text('GOTONG ROYONG!',540,500,92,'#ffd23f');}
  else{[['pakRT',180,1280],['ibuAnti',400,1270],['cucu',620,1270],['pria',860,1280],['embul',260,1420],['dudut',560,1440],['inah',830,1420]].forEach(([n,a,b])=>who(n,a,T,{pose:'duduk',face:'lembut',y:b,s:.9}));
    poly(x,[[540,1350],[450,1500],[630,1500]],'#ffd23f');rr(x,370,1495,340,30,14);sh(x,'#8a5a33',5);text('Doa untuk Mbah Wiryo',540,500,76);}
  front('siang');});
shot(111.3,'malam',(T,L)=>{const lit=T>117.2;zoom(700,1100,1+ss(seg(T,116,121))*.18,()=>{backdrop('malam',L,{bridge:1});lantern(820,1000,lit,T);
  for(let i=0;i<7;i++){if(T>120.6+i*.38){const a=850+i*32,b=1240-i*24;x.fillStyle=`rgba(255,226,150,${.95-i*.09})`;x.beginPath();x.ellipse(a+(i%2)*34,b,17-i,10-i*.6,-.6,0,TAU);x.fill();}}
  who('embul',330,T,{pose:lit?'gemetar':'berdiri',face:lit?'takut':(T>113.9?'kaget':'netral'),s:1.1,y:1400});});
  if(T>121)text('tap... tap... tap...',540,560,76,'#ffe27a');front('malam');});
shot(123.5,'malam',(T,L)=>{backdrop('malam',L,{bridge:1});lantern(930,1000,1,T);
  const u=seg(T,124.2,129.6),a=lerp(560,110,u);who('dudutB',a,T,{pose:'lari',dir:-1,y:1420,s:1.2});who('embul',lerp(820,640,u),T,{pose:T>125?'lari':'gemetar',dir:-1,y:1350});
  for(const[sx,r]of[[780,-.2],[880,.25]]){x.save();x.translate(sx,1490);x.rotate(r);x.beginPath();x.ellipse(0,0,36,62,0,0,TAU);sh(x,'#e0463a',6);x.beginPath();x.moveTo(-28,-8);x.lineTo(0,-40);x.lineTo(28,-8);x.lineWidth=11;x.strokeStyle='#ffd23f';x.stroke();x.restore();}
  if(T>127.2){const k=back(seg(T,127.2,127.6));x.save();x.translate(540,560);x.scale(k,k);text('SANDALNYA KETINGGALAN! 😂',0,0,62,'#ffe27a');x.restore();}
  front('malam');});
shot(129.9,'siang',(T,L)=>{backdrop('siang',L,{village:1});
  if(T>131){const e=back(seg(T,131,131.6));x.save();x.translate(545,1290);x.scale(e,e);x.translate(-545,-1290);who('embah',545,T,{pose:'melambai',face:'senang',y:1300,s:.78});drawProp(x,'panci',545+Math.sin(T*6)*4,1300-.8*.94*.78*735,{s:.62,rot:Math.PI+Math.sin(T*6)*.05,anchor:'c'});x.restore();}
  who('embul',350,T,{pose:'melambai',s:1.1,y:1390});who('dudut',720,T,{pose:'lompatGirang',y:1390});who('pakRT',950,T,{pose:'melambai',dir:-1,y:1290,s:.8});who('ibuAnti',110,T,{face:'senang',y:1290,s:.8});
  const k=back(seg(L,.2,.8));x.save();x.translate(540,520);x.scale(k*(1+.025*Math.sin(T*5)),k);rr(x,-450,-190,900,380,44);sh(x,'#d6322a',10,'#fff3d0');text('FOLLOW',0,-95,100);text('EMBAH INFORMASI',0,25,86,'#ffe27a');text('untuk cerita Embul berikutnya!',0,125,46);x.restore();
  front('siang');});
// ---------- subtitles
const SUB=[[0.01,3.6,'Suatu pagi, seluruh warga desa menemukan surat misterius'],[3.6,5.4,'di depan rumah masing-masing.'],[5.87,9.4,'Anehnya, semua surat memiliki tulisan tangan yang sama.'],[10.18,12.98,'Nama pengirimnya adalah Mbah Wiryo,'],[13.3,16.4,'seorang kakek yang sudah meninggal tujuh tahun lalu!'],[17.16,19.4,'Isi surat itu membuat warga ketakutan.'],[20.23,21.7,'Hanya ada satu kalimat:'],[22.25,24.75,'“Malam Jumat, datanglah ke jembatan tua.'],[25.31,27.35,'Ada janji yang belum kalian tepati.”'],[28.51,32.2,'Pak RT langsung melarang warga mendatangi jembatan tersebut.'],[32.35,34.85,'Namun, Embul dan Dudut justru semakin penasaran.'],[35.91,36.8,'Malam Jumat tiba.'],[37.29,41.25,'Dari kejauhan, terlihat sebuah lentera menyala di ujung jembatan.'],[41.76,43.85,'Padahal, tempat itu sudah lama tidak dihuni.'],[44.82,47,'Embul dan Dudut memberanikan diri mendekat.'],[47.52,52.2,'Di sana, mereka menemukan seorang pemuda sedang membawa sebuah kotak kayu tua.'],[53.1,56.1,'Ternyata pemuda itu adalah cucu Mbah Wiryo.'],[56.75,60.65,'Ia baru pulang dari kota setelah menemukan puluhan surat peninggalan kakeknya.'],[61.62,64.9,'Di dalam kotak itu terdapat catatan bahwa tujuh tahun lalu'],[64.97,68.75,'Mbah Wiryo pernah meminta bantuan warga membangun jembatan desa.'],[69.47,71.15,'Namun, ketika jembatan selesai,'],[71.33,73.4,'ia justru jatuh sakit dan meninggal'],[73.45,75.6,'sebelum sempat mengadakan syukuran bersama.'],[76.66,81,'Sang cucu akhirnya mengundang seluruh warga untuk menepati janji lama mereka,'],[81.2,84.9,'yaitu berkumpul dan merawat jembatan yang dahulu dibangun bersama.'],[85.85,88.1,'Namun, ketika semua warga berkumpul,'],[88.15,91.25,'Pak RT menemukan satu surat terakhir di dalam kotak.'],[91.81,93.6,'Isinya berbeda dari surat lainnya.'],[103.82,104.75,'Warga terdiam.'],[105.43,108,'Mereka akhirnya bergotong royong memperbaiki jembatan'],[108.11,110.9,'dan mengadakan doa bersama untuk mengenang Mbah Wiryo.'],[111.74,113.8,'Tetapi, ketika semua orang pulang,'],[113.95,116.25,'Embul melihat sesuatu yang membuatnya merinding.'],[116.94,120.15,'Lentera tua di ujung jembatan tiba-tiba menyala sendiri,'],[120.56,123.3,'lalu terdengar suara langkah kaki menjauh.'],[123.68,126.95,'Dudut langsung berlari paling depan,'],[127.23,129.3,'bahkan lupa membawa sandal!'],[130.31,134.5,'Jangan lupa follow channel EMBAH INFORMASI'],[134.59,136,'untuk mengikuti cerita Embul berikutnya.'],[136.07,139.7,'Karena terkadang, janji yang paling sederhana justru paling mudah dilupakan!']];
const main=document.getElementById('c'),mx=main.getContext('2d'),old=cv(W,H),ox=old.getContext('2d');
let cur=-1,oldIdx=-1;
function render(i,T){const s=S[i];x.save();s.fn(T,T-s.t);x.restore();}
window.frame=(T)=>{
  let i=0;while(i+1<S.length&&S[i+1].t<=T)i++;
  const L=T-S[i].t;
  if(i>0&&L<.45&&oldIdx!==i){x=ox;render(i-1,S[i].t-.02);oldIdx=i;}
  x=mx;x.clearRect(0,0,W,H);render(i,T);
  if(i>0&&L<.45){const u=ss(L/.45),w=W*(1-u);x.drawImage(old,0,0,w,H);const g=x.createLinearGradient(w-90,0,w,0);g.addColorStop(0,'rgba(255,250,235,0)');g.addColorStop(1,'rgba(255,250,235,.95)');x.fillStyle=g;x.fillRect(w-90,0,90,H);const g2=x.createLinearGradient(w,0,w+120,0);g2.addColorStop(0,'rgba(0,0,0,.4)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(w,0,120,H);}
  x.save();x.globalAlpha=.3;x.fillStyle=x.gp||(x.gp=x.createPattern(GR2,'repeat'));x.fillRect(0,0,W,H);x.restore();
  const c=SUB.find(s=>T>=s[0]&&T<s[1]+.15);
  if(c){const ls=lines(c[2],56,940);ls.forEach((l,k)=>text(l,540,1575+(k-(ls.length-1)/2)*70,56,'#fff3d0',{w:600,stroke:13,sc:'#2a1810'}));}
  return main.toDataURL('image/jpeg',.9);
};
import { GRAIN as GR2 } from './engine/paper.js';
