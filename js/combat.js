export const MOVES=[
{n:'Pugno',dm:1,lg:26,col:'#ffd54a',sk:2,st:.05,fx:'line',dur:.22},
{n:'Fendente',dm:1.3,lg:34,col:'#cfe8ff',sk:3,st:.07,fx:'arc',dur:.26},
{n:'Calcio Rotante',dm:1.6,lg:30,col:'#ff9a4a',sk:4,st:.08,fx:'spin',dur:.3},
{n:'Colpo a Terra',dm:2,lg:20,col:'#c9955a',sk:6,st:.1,fx:'slam',dur:.32},
{n:'FINALE!',dm:3,lg:44,col:'#ff4a6a',sk:10,st:.16,fx:'burst',dur:.4}];
export function spawn(g,x,y,col,n,s){for(let i=0;i<n;i++){const a=Math.random()*6.3,v=s*(.4+Math.random());g.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s*.3,t:.4+Math.random()*.3,c:col})}}
export function parts(g,c,dt){for(const q of g.parts){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=200*dt;c.globalAlpha=Math.max(0,q.t*2);c.fillStyle=q.c;c.fillRect(q.x,q.y,3,3)}c.globalAlpha=1;g.parts=g.parts.filter(q=>q.t>0)}
export class Combat{
constructor(g,e){this.g=g;this.e=e;this.ph='idle';this.t=0;this.hit=0;this.dur=.9;this.eat=3;this.an=null;this.cd=0;this.msg='Premi AZIONE per l\'Addition!'}
press(){if(this.ph=='idle'&&this.t>=0){this.ph='add';this.hit=0;this.cd=0;this.t=0;this.dur=.9}
else if(this.ph=='add'){const r=this.t/this.dur;r>=.6&&r<=1.05?this.land():this.fail('Fuori tempo!')}}
parry(){if(this.ph=='warn'||this.ph=='eatk'){const w=this.ph=='warn',g=this.g;g.sp=Math.min(100,g.sp+8);g.fx(g.p.x,g.p.y-30,'PARATA!','#6cf');spawn(g,g.p.x,g.p.y-10,'#6cf',14,110);g.shake=4;this.msg='Parata perfetta!';g.stop=.1;this.ph=w?'add':'idle';this.t=w?0:-.6;this.eat=3}}
land(){const g=this.g,p=g.p,e=this.e,m=MOVES[this.hit],cr=Math.random()<.15;
const d=Math.round((6+p.lv*2)*m.dm*(p.form>0?1.6:1)*p.pw*(.9+Math.random()*.2)*(cr?1.5:1));e.hp-=d;
const dx=e.x-p.x,dy=e.y-p.y,L=Math.hypot(dx,dy)||1;this.an={t:0,m,ux:dx/L,uy:dy/L,L};p.face=dx<0?-1:1;
g.fx(e.x,e.y-34,(cr?'CRIT ':'')+m.n+' -'+d,cr?'#ff0':m.col);spawn(g,e.x,e.y-10,m.col,10+this.hit*5,90+this.hit*30);
g.shake=Math.max(g.shake||0,m.sk*(cr?1.5:1));g.stop=m.st;g.sp=Math.min(100,g.sp+12+this.hit*4);
this.hit++;this.t=0;this.dur=Math.max(.45,.9-this.hit*.08);
if(e.hp<=0)return g.win(e);
if(this.hit>=5){this.ph='idle';this.t=-.8;this.msg='Addition completa x5!';g.sp=Math.min(100,g.sp+10)}
else if((this.hit==2||this.hit==3)&&!this.cd&&Math.random()<.75){this.cd=1;this.ph='warn';this.t=0;this.msg='Contrattacco! PARATA!'}}
fail(m){this.msg=m;this.ph='idle';this.t=-.6}
hurt(){const g=this.g,d=Math.round(this.e.atk*(g.p.form>0?.6:1));g.p.hp-=d;g.fx(g.p.x,g.p.y-30,'-'+d,'#f66');spawn(g,g.p.x,g.p.y-10,'#f66',12,100);g.shake=7;g.stop=.1;this.ph='idle';this.t=-.8;this.eat=3.5;this.msg='Colpito!';if(g.p.hp<=0)g.die()}
update(dt){this.t+=dt;const p=this.ph,a=this.an;
if(a){a.t+=dt;const k=Math.min(1,a.t/a.m.dur),s=Math.sin(Math.PI*k),L=Math.min(a.m.lg,Math.max(0,a.L-26)),P=this.g.p;P.ox=a.ux*L*s;P.oy=a.uy*L*s;this.e.rx=k>.4?a.ux*7*Math.sin(Math.PI*Math.min(1,(k-.4)*1.7)):0;if(k>=1){this.an=null;P.ox=P.oy=0;this.e.rx=0}}
if(p=='add'&&this.t>this.dur+.1)this.fail('Troppo tardi!');
else if(p=='warn'&&this.t>.6)this.hurt();
else if(p=='idle'&&this.t>=0){this.eat-=dt;if(this.eat<=0){this.ph='eatk';this.t=0;this.msg='Attacco nemico! PARATA!'}}
else if(p=='eatk'&&this.t>.6)this.hurt()}
draw(c){const e=this.e,p=this.ph,a=this.an;c.textAlign='center';
if(a){const k=Math.min(1,a.t/a.m.dur),f=a.m.fx;c.save();c.translate(e.x,e.y-12);c.globalAlpha=1-k*.7;c.strokeStyle=a.m.col;c.lineWidth=3;c.beginPath();
if(f=='line'){c.rotate(Math.atan2(a.uy,a.ux));c.moveTo(-26,0);c.lineTo(-26+40*k,0)}
else if(f=='arc')c.arc(0,0,24,-1.6+k*3,-.8+k*3.4);
else if(f=='spin'){c.arc(0,0,10+k*22,k*12,k*12+2.5);c.moveTo(0,0);c.arc(0,0,10+k*22,k*12+3.14,k*12+5.6)}
else if(f=='slam')c.ellipse(0,20,8+k*36,3+k*12,0,0,7);
else for(let i=0;i<10;i++){const q=i*.628;c.moveTo(Math.cos(q)*(8+k*14),Math.sin(q)*(8+k*14));c.lineTo(Math.cos(q)*(14+k*36),Math.sin(q)*(14+k*36))}
c.stroke();c.restore();c.globalAlpha=1}
if(p=='add'){const r=Math.min(1,this.t/this.dur),R=44*(1-r)+12;c.lineWidth=3;c.strokeStyle='#fff';c.beginPath();c.arc(e.x,e.y-14,12,0,7);c.stroke();c.strokeStyle=r>=.6?'#6f6':'#ffd54a';c.beginPath();c.arc(e.x,e.y-14,R,0,7);c.stroke()}
if(p=='warn'||p=='eatk'){c.fillStyle='#f33';c.font='bold 30px sans-serif';c.fillText('!',e.x,e.y-44)}
c.fillStyle='#000a';c.fillRect(e.x-22,e.y+18,44,6);c.fillStyle='#e33';c.fillRect(e.x-21,e.y+19,42*Math.max(0,e.hp/e.max),4)}}
