export class Combat{
constructor(g,e){this.g=g;this.e=e;this.ph='idle';this.t=0;this.hit=0;this.dur=.9;this.eat=3;this.msg='Premi AZIONE per l\'Addition!'}
press(){if(this.ph=='idle'&&this.t>=0){this.ph='add';this.hit=0;this.t=0;this.dur=.9}
else if(this.ph=='add'){const r=this.t/this.dur;r>=.6&&r<=1.05?this.land():this.fail('Fuori tempo!')}}
parry(){if(this.ph=='warn'||this.ph=='eatk'){const w=this.ph=='warn';this.g.sp=Math.min(100,this.g.sp+8);this.g.fx(this.g.p.x,this.g.p.y-30,'PARATA!','#6cf');this.msg='Parata perfetta!';this.g.stop=.1;this.ph=w?'add':'idle';this.t=w?0:-.6;this.eat=3}}
land(){const g=this.g,p=g.p,e=this.e;const d=Math.round((6+p.lv*2)*(1+this.hit*.35)*(p.form>0?1.6:1)*p.pw);e.hp-=d;g.fx(e.x,e.y-26,'-'+d,'#fff');g.sp=Math.min(100,g.sp+12+this.hit*4);g.stop=.07;this.hit++;this.t=0;this.dur=Math.max(.5,.9-this.hit*.08);
if(e.hp<=0)return g.win(e);
if(this.hit>=4){this.ph='idle';this.t=-.8;this.msg='Addition completa x4!';g.sp=Math.min(100,g.sp+10)}else if(this.hit==2&&Math.random()<.75){this.ph='warn';this.t=0;this.msg='Contrattacco! PARATA!'}}
fail(m){this.msg=m;this.ph='idle';this.t=-.6}
hurt(){const g=this.g,d=Math.round(this.e.atk*(g.p.form>0?.6:1));g.p.hp-=d;g.fx(g.p.x,g.p.y-30,'-'+d,'#f66');g.stop=.1;this.ph='idle';this.t=-.8;this.eat=3.5;this.msg='Colpito!';if(g.p.hp<=0)g.die()}
update(dt){this.t+=dt;const p=this.ph;
if(p=='add'&&this.t>this.dur+.1)this.fail('Troppo tardi!');
else if(p=='warn'&&this.t>.6)this.hurt();
else if(p=='idle'&&this.t>=0){this.eat-=dt;if(this.eat<=0){this.ph='eatk';this.t=0;this.msg='Attacco nemico! PARATA!'}}
else if(p=='eatk'&&this.t>.6)this.hurt()}
draw(c){const e=this.e,p=this.ph;c.textAlign='center';
if(p=='add'){const r=Math.min(1,this.t/this.dur),R=44*(1-r)+12;c.lineWidth=3;c.strokeStyle='#fff';c.beginPath();c.arc(e.x,e.y-14,12,0,7);c.stroke();c.strokeStyle=r>=.6?'#6f6':'#ffd54a';c.beginPath();c.arc(e.x,e.y-14,R,0,7);c.stroke()}
if(p=='warn'||p=='eatk'){c.fillStyle='#f33';c.font='bold 30px sans-serif';c.fillText('!',e.x,e.y-44)}
c.fillStyle='#000a';c.fillRect(e.x-22,e.y+18,44,6);c.fillStyle='#e33';c.fillRect(e.x-21,e.y+19,42*Math.max(0,e.hp/e.max),4)}}
