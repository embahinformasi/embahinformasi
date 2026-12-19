import * as THREE from 'three';
import * as A from './art.js';
import { cv, finishCut, GRAIN } from './engine/paper.js';
import { makeBook, coverCanvases, texOf, BW, BD, PG } from './engine/book.js';
import { cutMesh } from './engine/cutmesh.js';
import { makePost } from './engine/post.js';
import { SUB } from './subs.js';
const W=1080,H=1920,RS=.55,w=Math.round(W*RS),h=Math.round(H*RS),TAU=Math.PI*2,sn=Math.sin;
await Promise.all(['500','600','700'].map(n=>document.fonts.load(n+' 40px Fredoka')));
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),back=u=>{u=cl(u)-1;return 1+u*u*(2.7*u+1.7)};
const rnd=i=>{const v=sn(i*127.1)*43758.5;return v-Math.floor(v)};
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(w,h);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NeutralToneMapping;
const scene=new THREE.Scene();scene.background=new THREE.Color('#5a4033');
const cam=new THREE.PerspectiveCamera(43,w/h,.05,8);
scene.add(new THREE.HemisphereLight('#ffffff','#b09070',2.2));
const sun=new THREE.DirectionalLight('#fff0d0',1.9);sun.position.set(-.35,.8,.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-.35,right:.35,top:.45,bottom:-.2,near:.3,far:1.8});sun.shadow.bias=-.0004;scene.add(sun);
// wooden table
function canvas(cw,ch,f){const c=cv(cw,ch),x=c.getContext('2d');f(x,cw,ch);return c}
const wood=texOf(canvas(1024,1024,x=>{x.fillStyle='#8a5c3c';x.fillRect(0,0,1024,1024);for(let i=0;i<500;i++){x.strokeStyle=`rgba(${rnd(i)<.5?'50,25,10':'200,150,100'},.18)`;x.lineWidth=1+rnd(i+1)*4;const y=rnd(i+2)*1024;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(340,y+rnd(i+3)*30,680,y-rnd(i+4)*30,1024,y);x.stroke()}}));
const table=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshStandardMaterial({map:wood,roughness:.7}));table.rotation.x=-Math.PI/2;table.receiveShadow=true;scene.add(table);
const book=makeBook(coverCanvases(()=>{}));scene.add(book.root);book.setOpen(Math.PI/2);
const lam=m=>new THREE.MeshLambertMaterial({map:m.map,side:m.side,color:'#ffffff'});
for(const n of ['ground','back','leafFront','leafBack']){const o=book[n],m=lam(o.material);if(n.startsWith('leaf'))m.emissive=new THREE.Color(.12,.11,.1);o.material=m}
book.groundMat=book.ground.material;book.backMat=book.back.material;
table.material=new THREE.MeshLambertMaterial({map:wood});
// ---- page art
function grain(x,cw,ch){x.globalAlpha=.7;x.fillStyle=x.createPattern(GRAIN,'repeat');x.fillRect(0,0,cw,ch);x.globalAlpha=1}
const SKY={pagi:['#8fd6ee','#ffe9b8','#8fce6a','#6db354'],panik:['#ffb996','#ffe7b0','#9cc765','#76a94c'],hening:['#8393cf','#d5c8e8','#73a67c','#578a68'],ceria:['#6fd0f2','#fff3c4','#9ddb6b','#74bf50']};
const pc={};
function sky(m){return pc['s'+m]??=texOf(canvas(1100,750,(x,cw,ch)=>{const C=SKY[m],g=x.createLinearGradient(0,0,0,ch);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);x.fillStyle=g;x.fillRect(0,0,cw,ch);
 const circ=(px,py,r,col)=>{x.beginPath();x.arc(px,py,r,0,TAU);x.fillStyle=col;x.fill();x.lineWidth=6;x.strokeStyle='#fffaf0';x.stroke()};circ(930,130,70,'#ffd84a');
 for(const [px,py] of [[150,160],[560,110]]){circ(px,py,40,'#fff');circ(px+52,py-18,54,'#fff');circ(px+110,py,38,'#fff')}
 const hill=(y,a,col,p)=>{x.beginPath();x.moveTo(0,ch);for(let i=0;i<=cw;i+=20)x.lineTo(i,y+sn(i/170+p)*a);x.lineTo(cw,ch);x.fillStyle=col;x.fill()};hill(500,60,C[2],1);grain(x,cw,ch);hill(650,28,C[3],3)}))}
const PX=0,PZ=.205,PRX=.19,PRZ=.078;
function ground(m,dirty,waste){const k=['g',m,dirty,waste].join();return pc[k]??=texOf(canvas(1100,750,(x,cw,ch)=>{x.fillStyle=SKY[m][3];x.fillRect(0,0,cw,ch);for(let i=0;i<900;i++){x.fillStyle=rnd(i)<.5?'rgba(40,90,30,.25)':'rgba(220,240,150,.3)';x.fillRect(rnd(i+1)*cw,rnd(i+2)*ch,4,12)}
 const cx=cw/2,cy=PZ/BD*ch,rx=PRX/BW*cw,ry=PRZ/BD*ch;const e=(a,b,col)=>{x.beginPath();x.ellipse(cx,cy,a,b,0,0,TAU);x.fillStyle=col;x.fill()};e(rx+34,ry+30,'#fff5dc');e(rx+20,ry+18,'#b98a5a');e(rx,ry,['#47b4dc','#73a995','#8a9456'][dirty]);
 x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=5;for(let i=0;i<10;i++){const px=cx+(rnd(i+7)-.5)*rx*1.4,py=cy+(rnd(i+8)-.5)*ry*1.3;x.beginPath();x.arc(px,py,22,.3,2.6);x.stroke()}
 if(waste)for(let i=0;i<220;i++){const a=rnd(i)*TAU,d=Math.sqrt(rnd(i+5))*.92;x.fillStyle=i%3?'#5a3a1c':'#8a6a35';x.beginPath();x.arc(cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,4+rnd(i+1)*6,0,TAU);x.fill()}grain(x,cw,ch)}))}
// ---- characters (cached per pose)
const people=new Map();const HT={icin:.18,embul:.157,igit:.152};
function who(id,px,z,pose,face,t,o={}){const q=Math.floor((t%2)*4)/4,dir=o.dir??1,k=[id,pose,face,q,dir].join();let g=people.get(k);
 if(!g){const a=cv(A.PW,A.PH);A.drawPerson(a.getContext('2d'),A.CAST[id],A.pose(pose,q,A.CAST[id],dir,face));const s=HT[id]/800;g=cutMesh({c:finishCut(a,12),w:A.PW*s,h:A.PH*s,ax:.5,ay:(A.PADT+900)/A.PH});g.userData.tex.anisotropy=2;book.stage.add(g);people.set(k,g);
  if(people.size>160){const [ok,og]=people.entries().next().value;people.delete(ok);book.stage.remove(og);og.userData.tex.dispose()}}
 put(g,px,.001,z,o.s??1,o.k??1)}
const shown=[];
function put(g,px,py,z,s=1,k=1,rz=0){g.visible=true;g.position.set(px,py,z);g.scale.setScalar(s);g.rotation.set((k-1)*1.5,0,rz);shown.push(g)}
// generic cut-out from a canvas; width in metres
const items={};
function item(key,cw,ch,wm,f){return items[key]??=(()=>{const g=cutMesh({c:canvas(cw,ch,f),w:wm,h:wm*ch/cw,ax:.5,ay:1});book.stage.add(g);g.visible=false;return g})()}
function text(x,s,px,py,size,fill,lw,st='#3a2a24'){x.font=`700 ${size}px Fredoka`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(lw){x.lineWidth=lw;x.strokeStyle=st;x.strokeText(s,px,py)}x.fillStyle=fill;x.fillText(s,px,py)}
const threads=[];let nt=0;
function thread(px,y0,z){let m=threads[nt];if(!m){m=new THREE.Mesh(new THREE.CylinderGeometry(.0006,.0006,1,5),new THREE.MeshBasicMaterial({color:'#e8dcc0'}));book.stage.add(m);threads.push(m)}nt++;m.visible=true;m.position.set(px,y0+.3,z);m.scale.y=.6;shown.push(m)}
// hanging sign above the stage
function sign(lines,u,o={}){if(u<=0)return;const col=o.col??'#fff3d0',ch=lines.length*130+80,g=item('sg'+lines.join(),900,ch,.29,(x)=>{x.fillStyle=col;x.beginPath();x.roundRect(8,8,884,ch-16,50);x.fill();x.lineWidth=12;x.strokeStyle='#fffaf0';x.stroke();lines.forEach((l,i)=>{let s=104;x.font=`700 ${s}px Fredoka`;while(x.measureText(l).width>830){s-=4;x.font=`700 ${s}px Fredoka`}text(x,l,450,105+i*130,s,o.ink??'#5a3417')})});
 const y=(o.y??.268)+(1-back(u*1.8))*.35,z=o.z??.07;put(g,0,y+g.userData.h/2,z,o.s??.84);thread(-.1,y+g.userData.h/2,z-.002);thread(.1,y+g.userData.h/2,z-.002)}
function burst(s,px,py,z,u,fill='#ffd23f',sc=1){if(u<=0)return;const g=item('b'+s,900,200,.2,x=>{let f=130;x.font=`700 ${f}px Fredoka`;while(x.measureText(s).width>840){f-=4;x.font=`700 ${f}px Fredoka`}text(x,s,450,100,f,fill,34)});put(g,px,py,z,back(u*3)*sc,1,.05)}
const FC=['#ff8a3c','#ffd23f','#ff6f61','#f4f0e6','#ffa94d'];
function fishItem(i){return item('f'+i,220,130,.052,x=>{x.translate(125,65);const col=FC[i%5];x.fillStyle=col;x.strokeStyle='#fffaf0';x.lineWidth=8;x.beginPath();x.moveTo(-55,0);x.lineTo(-112,-42);x.lineTo(-112,42);x.closePath();x.fill();x.stroke();x.beginPath();x.ellipse(0,0,75,48,0,0,TAU);x.fill();x.stroke();x.fillStyle='#2a1c18';x.beginPath();x.arc(38,-10,9,0,TAU);x.fill();x.lineWidth=6;x.strokeStyle='#2a1c18';x.beginPath();x.arc(60,12,9,0,TAU);x.stroke()})}
function fishes(t,n,mode){for(let i=0;i<n;i++){const sp=mode==='fast'?1.6:mode==='gasp'?.15:.5,d=i%2?1:-1,a=i/n*TAU+d*t*sp+rnd(i)*.8,r=.45+.4*rnd(i+3),px=PX+Math.cos(a)*PRX*r*(1),z=PZ+sn(a)*PRZ*r,g=fishItem(i);
 const dir=(-sn(a)*d)>0?1:-1;g.visible=true;shown.push(g);g.scale.set(dir,1,1);
 if(mode==='gasp'){g.position.set(px,.022+sn(t*9+i)*.003,z);g.rotation.set(0,0,dir*(.8+sn(t*8+i)*.1))}else{g.position.set(px,.02+Math.max(0,sn(t*(mode==='fast'?5:2)+i*2))*(mode==='fast'?.025:.004),z);g.rotation.set(-.55,0,0)}
 g.children[0].geometry.center();g.children[1].geometry.center()}}
// particles
function parts(n,color,r){const im=new THREE.InstancedMesh(new THREE.SphereGeometry(r,7,5),new THREE.MeshStandardMaterial({color,roughness:.6}),n);im.frustumCulled=false;book.stage.add(im);im.visible=false;return im}
const D=new THREE.Object3D(),pel=parts(120,'#9a6226',.0032),drop=parts(150,'#e6f8ff',.0026),conf=parts(90,'#ffcc33',.004),bub=parts(30,'#cdefff',.005);
function emit(im,n,f){for(let i=0;i<im.count;i++){if(i<n){const p=f(i);D.position.set(p[0],p[1],p[2]);D.rotation.set(i,i*2,0);D.scale.setScalar(1)}else D.scale.setScalar(1e-5),D.position.set(0,-1,0);D.updateMatrix();im.setMatrixAt(i,D.matrix)}im.instanceMatrix.needsUpdate=true;im.visible=true;shown.push(im)}
const feed=(t,x0,y0,n,sp)=>emit(pel,n,i=>{const u=(t*1.1+rnd(i))%1;return[x0*(1-u)+(rnd(i+3)-.5)*.14*u*sp,y0*(1-u*u)+.04*sn(u*3)+.004,.11+(PZ-.11)*u+(rnd(i+4)-.5)*.07*u]});
const bubbles=(t,n)=>emit(bub,n,i=>{const u=(t*.5+rnd(i+20))%1;return[(rnd(i+31)-.5)*.3,.004+u*.07,PZ+(rnd(i+2)-.5)*.1]});
// bottle + pump device (real 3D)
const std=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});
function mesh(geo,c,parent){const m=new THREE.Mesh(geo,std(c));m.castShadow=true;parent.add(m);return m}
function bottle(){const g=new THREE.Group();const b=mesh(new THREE.CylinderGeometry(.012,.012,.042,16),'#9fd8f5',g);b.material.transparent=true;b.material.opacity=.85;mesh(new THREE.CylinderGeometry(.0125,.0125,.012,16),'#e0463a',g);mesh(new THREE.CylinderGeometry(.005,.009,.012,12),'#9fd8f5',g).position.y=.027;mesh(new THREE.CylinderGeometry(.0058,.0058,.006,12),'#2f8fe0',g).position.y=.035;book.stage.add(g);g.visible=false;return g}
const bots=[0,1,2].map(bottle);
const dev=new THREE.Group();book.stage.add(dev);dev.visible=false;
mesh(new THREE.BoxGeometry(.04,.032,.03),'#66707c',dev).position.set(.195,.016,.14);
mesh(new THREE.CylinderGeometry(.0045,.0045,.09,10),'#4a5560',dev).position.set(.195,.055,.14);
const pp=mesh(new THREE.CylinderGeometry(.0045,.0045,.31,10),'#4a5560',dev);pp.rotation.z=Math.PI/2;pp.position.set(.04,.1,.14);
mesh(new THREE.CylinderGeometry(.0045,.0045,.1,10),'#8a5a34',dev).position.set(-.115,.05,.14);
const dbots=[-.08,0,.08].map(px=>{const b=bottle();b.visible=true;dev.add(b);b.rotation.z=Math.PI/2;b.position.set(px,.1,.14);return b});
function device(t,on){dev.visible=true;shown.push(dev);if(on)emit(drop,150,i=>{const u=(t*1.5+rnd(i))%1;return[[-.08,0,.08][i%3]+(rnd(i+9)-.5)*.07*u,.095+u*.03-u*u*.12,.14+u*.065+(rnd(i+5)-.5)*.04*u]})}
const sack=()=>item('sack',220,300,.05,x=>{x.fillStyle='#d9a85a';x.beginPath();x.roundRect(10,30,200,265,40);x.fill();x.lineWidth=10;x.strokeStyle='#fffaf0';x.stroke();x.fillStyle='#fff3d0';x.fillRect(35,110,150,90);text(x,'PAKAN',110,155,48,'#5a3417')});
const bulb=()=>item('bulb',220,260,.05,x=>{x.strokeStyle='#ffb52e';x.lineWidth=12;for(let i=0;i<8;i++){const a=i*TAU/8;x.beginPath();x.moveTo(110+Math.cos(a)*75,105+sn(a)*75);x.lineTo(110+Math.cos(a)*102,105+sn(a)*102);x.stroke()}x.fillStyle='#ffe45c';x.beginPath();x.arc(110,105,60,0,TAU);x.fill();x.fillStyle='#8a8f99';x.fillRect(82,158,56,60)});
const mag=()=>item('mag',260,260,.065,x=>{x.strokeStyle='#8a5a34';x.lineWidth=36;x.lineCap='round';x.beginPath();x.moveTo(160,160);x.lineTo(232,232);x.stroke();x.fillStyle='rgba(215,244,255,.95)';x.beginPath();x.arc(105,105,80,0,TAU);x.fill();x.strokeStyle='#ffb13b';x.lineWidth=24;x.stroke()});
const net=()=>item('net',200,460,.055,x=>{x.strokeStyle='#8a5a34';x.lineWidth=18;x.beginPath();x.moveTo(100,0);x.lineTo(100,320);x.stroke();x.strokeStyle='#e0463a';x.lineWidth=14;x.fillStyle='#eef6ff';x.beginPath();x.ellipse(100,385,82,66,0,0,TAU);x.fill();x.stroke();x.lineWidth=3;x.strokeStyle='#8aa';for(let i=30;i<180;i+=22){x.beginPath();x.moveTo(i,335);x.lineTo(i,435);x.stroke()}});
const bucket=()=>item('bkt',240,220,.06,x=>{x.fillStyle='#5b9bd5';x.beginPath();x.moveTo(20,60);x.lineTo(220,60);x.lineTo(190,210);x.lineTo(50,210);x.fill();x.fillStyle='#ffd23f';x.beginPath();x.ellipse(120,42,44,26,0,0,TAU);x.fill();x.beginPath();x.moveTo(84,42);x.lineTo(50,16);x.lineTo(50,66);x.fill()});
const house=item('house',420,420,.095,x=>{x.fillStyle='#e9c98a';x.fillRect(60,190,300,230);x.fillStyle='#c4593f';x.beginPath();x.moveTo(10,200);x.lineTo(210,20);x.lineTo(410,200);x.fill();x.fillStyle='#8a5a34';x.fillRect(170,280,85,140);x.fillStyle='#8fd6ee';x.fillRect(90,240,60,60);x.fillRect(270,240,60,60)});
const tree=i=>item('tree'+i,260,380,.07,x=>{x.fillStyle='#9a6a3a';x.fillRect(112,200,36,180);x.fillStyle='#4fae52';for(const [a,b,r] of [[130,100,95],[70,165,62],[190,168,62]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}});
const F='front';
// ---- scenes: [start, sky, water(0 clean,1,2 dirty), waste, fn]
const SC=[
[0,'panik',2,0,(t,l,k)=>{fishes(t,8,'gasp');bubbles(t,10);who('icin',.0,.085,l<2.9?'lompatKaget':'bingung',l<2.9?'panik':'cemas',l,{k,s:1.1});if(l<2.7)sign(['EMBUL MENYELAMATKAN','KOLAM IKAN','DENGAN BOTOL BEKAS!'],1,{y:.255,z:.09,ink:'#b8321f'});burst('MEGAP-MEGAP!',0,.33,.05,l-5.5,'#fff',1.25)}],
[9.15,'panik',2,0,(t,l,k)=>{fishes(t,8,'gasp');who('icin',.09,.095,'menunjuk',l<2?'cemas':'kaget',l,{k,dir:-1,s:1.05});put(sack(),.165,.075,.1,1,k);feed(t,.05,.09,40,1);burst('TIDAK MAU!',-.09,.2,.1,l-3,'#ff6f61')}],
[14.4,'pagi',2,0,(t,l,k)=>{fishes(t,6,'gasp');const u=cl(l/2.2);who('embul',-.28+.2*u,.1,u<1?'jalan':'jongkok',u<1?'serius':'penasaran',l,{k});who('igit',-.34+.43*u,.085,u<1?'jalan':'menunjuk',u<1?'netral':'penasaran',l,{k,dir:u<1?1:-1})}],
[19.45,'hening',2,1,(t,l,k)=>{fishes(t,4);bubbles(t,l>4.6?3:12);who('embul',-.085,.095,'berpikirDagu',l<4.6?'penasaran':'kaget',l,{k});who('igit',.09,.095,l<4.6?'intip':'tutupMulut','kaget',l,{k,dir:-1});if(l<4.6)burst('SISA PAKAN!',0,.22,.09,l-1.6,'#ffd23f',1.3);burst('KURANG OKSIGEN!',0,.27,.08,l-4.7,'#ff6f61',1.3)}],
[28.45,'ceria',2,1,(t,l,k)=>{fishes(t,6);who('embul',0,.085,l<2.2?'lompatGirang':'menunjuk','semangat',l,{k,s:1.15});put(bulb(),0,.265,.085,back((l-.2)*2.5));const u=l-2.6;[-.12,.09,.145].forEach((px,i)=>{if(u>i*.5){const b=bots[i];put(b,px,.025+Math.max(0,1-(u-i*.5)*3)*.15,.12,1.3,1,(i-1)*.25);b.rotation.x=0}});burst('IDE!',.12,.21,.09,l-.4)}],
[36.15,'pagi',2,0,(t,l,k)=>{const on=t>42.9;fishes(t,8,on?'':'gasp');device(t,on);who('embul',-.095,.075,on?'lompatGirang':'menunjuk',on?'senang':'fokus',l,{k});who('igit',.08,.075,on?'tepuk':'berdiri',on?'tertawa':'semangat',l,{k});if(on)bubbles(t,30);sign(['ALAT PERCIKAN','BOTOL BEKAS'],l-.5);if(on)burst('BYUUR!',-.1,.045,.29,t-43,'#fff')}],
[48,'pagi',1,1,(t,l,k)=>{fishes(t,6);who('icin',-.07,.095,'menunjuk','fokus',l,{k,s:1.05});put(net(),.035+sn(t*3)*.05,.115,.19,1,k,.25);put(bucket(),-.165,.052,.12,1,k);sign(['BERSIHKAN &','KURANGI IKAN'],l-.6)}],
[53.5,'ceria',0,0,(t,l,k)=>{fishes(t,10,'fast');device(t,1);who('embul',-.115,.085,'tepuk','senang',l,{k});who('icin',0,.075,l<4?'berdiri':'lompatGirang',l<4?'senang':'tertawa',l,{k});who('igit',.11,.085,'melambai','tertawa',l,{k,dir:-1});burst('SELAMAT!',0,.25,.09,l-4.4,'#ffd23f',1.3)}],
[62.2,'hening',0,0,(t,l,k)=>{fishes(t,7);const r=t>66;who('embul',r?-.085:0,.1,r?'menunjuk':'berpikirDagu',r?'serius':'misterius',l,{k,s:1.05});if(!r){put(mag(),.08+sn(t*2)*.015,.125,.11,back(l*2));burst('?!',.1,.21,.09,l-1,'#fff',1.3)}else{const u=t-66;who('icin',.09,.085,'garukKepala','gugup',l,{k:back(u*2)});put(sack(),.17,.075,.09);burst('MAS ICIN SENDIRI!',0,.25,.09,u-2.2,'#ff6f61',1.3)}}],
[70.8,'panik',1,1,(t,l,k)=>{fishes(t,8);const p=t>77.7;who('icin',.075,.085,p?'tertawaTerbahak':'menunjuk',p?'tertawa':'bangga',l,{k,dir:-1,s:1.08});put(sack(),.165,.085,.1,p?1.25:1);feed(t,.035,.1,p?120:45,p?1.6:1);if(p){emit(conf,90,i=>[(rnd(i)-.5)*.42,.34-((t*(.08+rnd(i+1)*.08)+rnd(i+2)*.34)%.34),.02+rnd(i+3)*.24]);who('embul',-.11,.095,'garukKepala','gugup',l);sign(t<79.4?['WADUH!']:['PESTA PAKAN','TIAP HARI?!'],1,{col:'#ffe27a'})}else sign(['BIAR CEPAT BESAR!'],l-3)}],
[83.55,'pagi',0,0,(t,l,k)=>{fishes(t,7);who('icin',.07,.085,'berdiri','lembut',l,{k});who('embul',-.085,.095,'menunjuk','lembut',l,{k});feed(t,.05,.07,6,.5);sign(['✓ PAKAN SECUKUPNYA','✓ KOLAM BERSIH'],l-.8)}],
[93.65,'ceria',0,0,(t,l,k)=>{fishes(t,10,'fast');device(t,1);bubbles(t,16);const n=t>100.7;who('icin',.105,.075,'tepuk','senang',l,{k});who('igit',-.11,.085,n?'melambai':'tepuk','tertawa',l,{k});who('embul',0,.095,n?'melambai':'berdiri',n?'semangat':'bangga',l,{k,s:1.08});if(!n)sign(['JAGA AIRNYA,','BUKAN CUMA PAKANNYA!'],l-1)}],
[106.3,'ceria',0,0,(t,l,k)=>{fishes(t,8,'fast');who('embul',0,.1,'melambai','senang',l,{k,s:1.1});who('igit',.11,.085,'melambai','tertawa',l,{k,dir:-1});who('icin',-.11,.085,'melambai','senang',l,{k});sign(['FOLLOW','EMBAH INFORMASI'],l,{col:'#ffe27a'})}],
];
const post=makePost(R,scene,cam,w,h);post.bloom.enabled=false;post.vig.uniforms.amt.value=.4;
const out=document.getElementById('c'),x=out.getContext('2d');
function hud(t){text(x,'EMBAH INFORMASI',220,80,38,'#fff6df',9);const s=SUB.find(s=>t>=s[0]-.05&&t<s[1]+.2);if(!s)return;x.font='700 58px Fredoka';const L=[''];for(const wd of s[2].split(' ')){const u=(L.at(-1)+' '+wd).trim();if(x.measureText(u).width>920)L.push(wd);else L[L.length-1]=u}L.forEach((l,i)=>text(x,l,540,1590+(i-(L.length-1)/2)*76,58,'#fff6df',13))}
window.render=t=>{let i=0;while(i<SC.length-1&&t>=SC[i+1][0])i++;const [a,m,dirty,waste,f]=SC[i],l=t-a;
 for(const o of shown)o.visible=false;shown.length=0;nt=0;
 const turn=i?cl(l/.7):1,k=back(i?(l-.3)/.6:1);
 let d=dirty,ws=waste;if(i===5&&t>43.5)d=1;if(i===6&&l>3)ws=0,d=0;if(i===9&&l>4)d=2;
 const gt=ground(m,d,ws),st=sky(m);
 if(turn<1){const pm=SC[i-1];book.groundMat.map=ground(pm[1],pm[2],pm[3]);book.backMat.map=sky(pm[1]);book.leafFront.material.map=gt;book.leafBack.material.map=st;
  // old page stays until the leaf sweeps over it
  book.groundMat.map=gt;book.setLeaf(turn);for(const q of [book.leafFront.material,book.leafBack.material]){q.needsUpdate=true}}
 else{book.setLeaf(0);book.groundMat.map=gt}
 book.backMat.map=st;book.groundMat.needsUpdate=book.backMat.needsUpdate=true;
 put(house,-.155,.095,.012,1,k);put(tree(0),.085,.07,.015,1,k);put(tree(1),.165,.082,.02,1,k);
 f(t,l,Math.max(.02,k));
 const z=cl(l/9),cx=sn(t*.13)*.035,dist=1.03-.07*z;
 cam.position.set(cx,PG+.1+dist*.5,.1+dist*.866);cam.lookAt(0,PG+.115,.1);
 post.dof.focus=cam.position.distanceTo(new THREE.Vector3(0,PG+.07,.11));post.dof.aper=7;post.dof.maxCoc=7;
 R.setRenderTarget(null);R.render(scene,cam);x.imageSmoothingQuality='high';x.drawImage(R.domElement,0,0,W,H);hud(t);
 return out.toDataURL('image/jpeg',.9).slice(23)};
window.ready=true;
