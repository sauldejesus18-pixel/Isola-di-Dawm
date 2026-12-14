import {gen,solid,drawMap,T,W,H} from './world.js';
import {Combat,parts} from './combat.js';
import {IMG} from './assets.js';
import {FRUITS,PASTS,CREW} from './data.js';
const $=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d'),Z=2.4;
const SV='dawn_save_v1';let g={p:null,sp:0,stop:0,fxs:[],parts:[],shake:0,combat:null,done:{},crew:0,kills:0,time:0,msgT:0};
const defs=[['chest','c1',15,19],['chest','c2',23,25],['chest','c3',13,28],['sign','s1',16,23],['npc','mira',21,20],
['enemy','e1',24,22,'Bandito',40,6],['enemy','e2',12,25,'Bandito',40,6],['enemy','e3',21,29,'Bandito',40,6],['enemy','boss',18,14,'Higuma (Boss Banditi)',120,14]];
const map=gen(defs.map(d=>[d[2],d[3]]));let pier=[18,38];for(let y=H-1;y>0;y--)if(map[y][18]==1){pier=[18,y];break}
let objs=[];const mk=()=>{objs=defs.map(d=>({k:d[0],id:d[1],x:d[2]*T+16,y:d[3]*T+16,n:d[4],hp:d[5],max:d[5],atk:d[6]}));objs.push({k:'pier',id:'pier',x:pier[0]*T+16,y:pier[1]*T+16})};mk();
function msg(t){$('msg').textContent=t;$('msg').style.opacity=1;g.msgT=4}
g.fx=(x,y,s,c)=>g.fxs.push({x,y,s,c,t:1});
function hud(){const p=g.p;$('hud').innerHTML=`Capitano · <b>${p.fn}</b><br>Nuoto: ${p.swim?'SÌ':'NO'} · Berry: <b>${p.berry}</b> · Taglia: <i>${p.bounty.toLocaleString('it')} B</i><br>Lv ${p.lv} · HP ${Math.max(0,p.hp)}/${p.mhp} · SP ${Math.floor(g.sp)}%${p.form>0?' · FORMA '+Math.ceil(p.form)+'s':''}${g.crew?' · Ciurma: Mira':''}`;$('bF').classList.toggle('on',g.sp>=100&&!(p.form>0))}
function save(){try{localStorage.setItem(SV,JSON.stringify({p:g.p,sp:g.sp,done:g.done,crew:g.crew,kills:g.kills}))}catch(e){}}
function begin(f,pa,load){const F=FRUITS[f],P=PASTS[pa];if(load){Object.assign(g,load)}else{const mhp=100+P.hp;g.p={x:18*T+16,y:22*T+16,fk:f,pk:pa,fn:F.name,swim:F.swim,pw:F.pw+(P.pw||0),lv:1,exp:0,berry:0,bounty:0,mhp,hp:mhp,form:0}}
g.p.swim=FRUITS[g.p.fk].swim;objs=objs.filter(o=>!g.done[o.id]);$('start').style.display='none';msg(load?'Bentornato!':'Esplora l\'Isola di Dawn! '+PASTS[g.p.pk].msg+' Avvicinati ai forzieri o al cartello e premi AZIONE.');save()}
g.win=e=>{const p=g.p;g.combat=null;g.done[e.id]=1;objs=objs.filter(o=>o!==e);const boss=e.id=='boss',xp=boss?60:20;p.exp+=xp;p.berry+=boss?3000:300;p.bounty+=boss?500000:0;g.kills++;g.fx(e.x,e.y-30,'+'+xp+' EXP','#ffd54a');
while(p.exp>=p.lv*30){p.exp-=p.lv*30;p.lv++;p.mhp+=10;p.hp=p.mhp;g.fx(p.x,p.y-40,'LEVEL UP!','#6f6')}
msg(boss?'Hai sconfitto Higuma! Taglia: 500.000 B':'Nemico sconfitto! +'+xp+' EXP');save()};
g.die=()=>{const p=g.p;g.combat=null;p.hp=p.mhp;p.x=18*T+16;p.y=22*T+16;p.berry=Math.floor(p.berry/2);objs.forEach(o=>{if(o.k=='enemy')o.hp=o.max});msg('Sei crollato... ti risvegli al campo (-50% Berry).')};
function act(){if(g.combat)return g.combat.press();const p=g.p;let b=null,bd=56;for(const o of objs){const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd){bd=d;b=o}}
if(!b)return msg('Niente di interessante qui.');
if(b.k=='chest'){g.done[b.id]=1;objs=objs.filter(o=>o!==b);const n=b.id=='c3'?1500:500;p.berry+=n;msg(`Hai aperto il forziere! +${n} Berry`+(b.id=='c3'?' e Mappa della Rotta!':''));save()}
else if(b.k=='sign')msg('Cartello: "Isola di Dawn. Il Boss Higuma comanda i banditi a nord. Usa AZIONE per colpire, PARATA per difenderti!"');
else if(b.k=='enemy'){g.combat=new Combat(g,b);msg(b.n+' ti sfida!')}
else if(b.k=='pier')msg('Un molo con una piccola barca. La navigazione arriverà nella prossima versione!');
else if(b.k=='npc'){if(g.crew)msg(`Mira: "Segreto: ${CREW.secret}. Sogno: ${CREW.dream}."`);else if(g.kills>=3){g.crew=1;g.p.pw+=.1;msg('Missione legame completata! Mira si unisce alla ciurma (+10% danno).');save()}else msg(`Mira (${CREW.role}) · ${CREW.origin}. Sogno: ${CREW.dream}. Missione: ${CREW.quest} (${g.kills}/3)`)}}
function forma(){if(g.sp>=100&&!(g.p.form>0)){g.p.form=12;g.sp=0;msg('TRASFORMAZIONE! Danni x1.6, danni subiti -40% per 12s');g.stop=.2}}
// input
const K={},J={x:0,y:0};addEventListener('keydown',e=>{K[e.key]=1;if(e.key==' ')act();if(e.key=='p')g.combat?.parry();if(e.key=='f')forma()});addEventListener('keyup',e=>K[e.key]=0);
const joy=$('joy'),kn=$('knob');let jid=null;const jm=e=>{const r=joy.getBoundingClientRect();let dx=e.clientX-r.left-65,dy=e.clientY-r.top-65,l=Math.hypot(dx,dy),m=45;if(l>m){dx*=m/l;dy*=m/l}J.x=dx/m;J.y=dy/m;kn.style.transform=`translate(${dx}px,${dy}px)`};
joy.addEventListener('pointerdown',e=>{jid=e.pointerId;joy.setPointerCapture(jid);jm(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId==jid)jm(e)});const jend=e=>{jid=null;J.x=J.y=0;kn.style.transform=''};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
$('bA').addEventListener('pointerdown',act);$('bP').addEventListener('pointerdown',()=>g.combat?.parry());$('bF').addEventListener('pointerdown',forma);
// start
const pb=$('pasts');for(const k in PASTS){const b=document.createElement('button');b.textContent=PASTS[k].n;b.dataset.p=k;pb.appendChild(b)}
let selP='orfano';pb.onclick=e=>{if(e.target.dataset.p){selP=e.target.dataset.p;[...pb.children].forEach(c=>c.style.borderColor=c==e.target?'#fff':'#d4a62a')}};pb.children[0].style.borderColor='#fff';
document.querySelectorAll('#start [data-f]').forEach(b=>b.onclick=()=>begin(b.dataset.f,selP));
let sv=null;try{sv=JSON.parse(localStorage.getItem(SV))}catch(e){}if(sv&&sv.p){const b=document.createElement('button');b.innerHTML='Continua partita';b.onclick=()=>begin(sv.p.fk,sv.p.pk,sv);$('start').querySelector('.big').prepend(b)}
// loop
function rs(){cv.width=innerWidth;cv.height=innerHeight;ctx.imageSmoothingEnabled=false}rs();addEventListener('resize',rs);
const swatch=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
function obj(nm,x,y,h){const i=IMG[nm],w=i.width/i.height*h;ctx.fillStyle='#0004';ctx.fillRect(x-w/3,y+8,w*.66,4);ctx.drawImage(i,x-w/2,y+12-h,w,h)}
function person(x,y,hat,shirt,pants,sword,aura,nm,fl){const im=IMG[nm];if(aura){ctx.fillStyle='#b070ff55';ctx.beginPath();ctx.arc(x,y-4,22,0,7);ctx.fill()}if(im){const h=52,w=im.width/im.height*h;ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(x,y+12,12,4,0,0,7);ctx.fill();ctx.save();ctx.translate(x,0);ctx.scale(fl||1,1);ctx.drawImage(im,-w/2,y+13-h,w,h);ctx.restore();return}swatch('#0004',x-9,y+9,18,5);swatch(pants,x-6,y+2,12,8);swatch('#6b3a1a',x-6,y+10,5,3);swatch('#6b3a1a',x+1,y+10,5,3);swatch(shirt,x-7,y-8,14,11);swatch('#f2c9a0',x-5,y-17,10,9);swatch('#111',x-5,y-17,10,3);swatch(hat,x-10,y-21,20,5);swatch(hat,x-6,y-27,12,7);if(hat=='#e8b84a')swatch('#c22',x-6,y-22,12,2);if(sword){swatch('#ddd',x+9,y-14,3,18);swatch('#a80',x+7,y+3,7,2)}}
let last=performance.now();function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;g.time+=dt;if(g.p&&$('start').style.display=='none')tick(dt);requestAnimationFrame(loop)}requestAnimationFrame(loop);
function tick(dt){const p=g.p;if(g.stop>0){g.stop-=dt;dt*=.05}
if(g.msgT>0){g.msgT-=dt;if(g.msgT<=0)$('msg').style.opacity=.0}
let mx=J.x+(K.d||K.ArrowRight?1:0)-(K.a||K.ArrowLeft?1:0),my=J.y+(K.s||K.ArrowDown?1:0)-(K.w||K.ArrowUp?1:0);
if(g.combat){mx=my=0;g.combat.update(dt)}
const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const sp=p.form>0?125:100,ac=Math.min(1,dt*(l>.1?12:9));p.vx=(p.vx||0)+(mx*sp-(p.vx||0))*ac;p.vy=(p.vy||0)+(my*sp-(p.vy||0))*ac;const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;if(!solid(map,nx,p.y+4,p.swim))p.x=nx;else p.vx=0;if(!solid(map,p.x,ny+4,p.swim))p.y=ny;else p.vy=0;if(Math.abs(mx)>.1)p.face=mx<0?-1:1;if(!g.combat){p.ox=0;p.oy=0}const mv=Math.hypot(p.vx,p.vy)>10;
if(p.form>0){p.form-=dt;if(p.form<=0)msg('La trasformazione svanisce.')}
$('bP').style.display=g.combat&&(g.combat.ph=='warn'||g.combat.ph=='eatk')?'block':'none';
const vw=cv.width/Z,vh=cv.height/Z;const tx=Math.max(0,Math.min(W*T-vw,p.x-vw/2)),ty=Math.max(0,Math.min(H*T-vh,p.y-vh/2));g.cx=g.cx==null?tx:g.cx+(tx-g.cx)*Math.min(1,dt*8);g.cy=g.cy==null?ty:g.cy+(ty-g.cy)*Math.min(1,dt*8);const sh=g.shake>0?(Math.random()-.5)*g.shake:0,cx=g.cx+sh,cy=g.cy+sh;g.shake=Math.max(0,g.shake-dt*40);
ctx.setTransform(Z,0,0,Z,-cx*Z,-cy*Z);ctx.fillStyle='#173d63';ctx.fillRect(cx,cy,vw,vh);drawMap(ctx,map,cx,cy,vw,vh,g.time);
const ents=[...objs,{k:'me',x:p.x+(p.ox||0),y:p.y+(p.oy||0)}].sort((a,b)=>a.y-b.y);
for(const o of ents){const x=Math.round(o.x+(o.rx||0)),y=Math.round(o.y);
if(o.k=='me'){ctx.strokeStyle=p.form>0?'#ffd54a':'#a070ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+10,13,5,0,0,7);ctx.stroke();person(x,y+(mv?-Math.abs(Math.sin(g.time*12))*2:0),'#1f3b73','#eee','#222',1,p.form>0,'player',p.face||1)}
else if(o.k=='chest'&&IMG.chest)obj('chest',x,y,30);else if(o.k=='chest'){swatch('#0005',x-12,y+8,24,5);swatch('#7a4a1c',x-12,y-8,24,16);swatch('#d4a62a',x-12,y-8,24,4);swatch('#d4a62a',x-2,y-4,4,7)}
else if(o.k=='sign'&&IMG.sign)obj('sign',x,y,34);else if(o.k=='sign'){swatch('#5a3a1c',x-2,y-4,4,14);swatch('#a8743a',x-12,y-14,24,12);swatch('#6b4420',x-9,y-10,18,2)}
else if(o.k=='pier'&&IMG.pier)obj('pier',x,y,64);else if(o.k=='pier'){swatch('#8a5a2a',x-14,y-8,28,34);swatch('#6b4420',x-14,y+6,28,3);swatch('#6b4420',x-14,y+18,28,3);swatch('#b7814a',x-8,y+22,16,10)}
else if(o.k=='npc'){person(x,y,'#e87a2a','#2a9a8a','#fff',0,0,'mira',1);ctx.fillStyle='#ffd54a';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText(g.crew?'Mira ★':'Mira',x,y-32)}
else if(o.k=='enemy'){const b=o.id=='boss';person(x,y,b?'#111':'#c22',b?'#222':'#7a5a3a',b?'#333':'#3a4a6a',1,0,b?'boss':'bandit',o.x>p.x?-1:1);ctx.fillStyle='#ffd54a';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText(o.n,x,y-32);
if(g.combat&&g.combat.e==o||(!g.combat&&Math.hypot(o.x-p.x,o.y-p.y)<56)){ctx.strokeStyle='#fff';ctx.lineWidth=2;for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.moveTo(x+sx*18,y-6+sy*10-sy*5);ctx.lineTo(x+sx*18,y-6+sy*10);ctx.lineTo(x+sx*18-sx*5,y-6+sy*10);ctx.stroke()}}}}
g.combat?.draw(ctx);parts(g,ctx,dt);
for(const f of g.fxs){f.t-=dt;f.y-=20*dt;ctx.globalAlpha=Math.max(0,f.t);ctx.fillStyle=f.c;ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(f.s,f.x,f.y)}ctx.globalAlpha=1;g.fxs=g.fxs.filter(f=>f.t>0);
if(g.combat){ctx.setTransform(Z,0,0,Z,0,0);ctx.fillStyle='#000a';ctx.fillRect(0,vh-26,vw,16);ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(g.combat.msg,vw/2,vh-14)}
if(!g.combat&&g.sp<100&&g.p.form<=0)g.sp=Math.max(0,g.sp-dt*.5);hud()}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
