import {IMG} from './assets.js';
export const T=32,W=36,H=44;
const h=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
export function gen(keep){const m=[];for(let y=0;y<H;y++){m[y]=[];for(let x=0;x<W;x++){const dx=(x-18)/15,dy=(y-22)/19,d=Math.hypot(dx,dy)+(h(x,y)-.5)*.2;let t=d<.72?2:d<.86?1:0;
if(t==2&&h(y,x)>.8&&d>.15&&!keep.some(k=>Math.hypot(k[0]-x,k[1]-y)<2.5))t=3;m[y][x]=t}}return m}
export function solid(m,px,py,swim){const x=Math.floor(px/T),y=Math.floor(py/T);if(x<0||y<0||x>=W||y>=H)return true;const t=m[y][x];return t==3||(t==0&&!swim)}
export function drawMap(c,m,cx,cy,vw,vh,time){const x0=Math.max(0,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T)),x1=Math.min(W-1,Math.ceil((cx+vw)/T)),y1=Math.min(H-1,Math.ceil((cy+vh)/T));
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=m[y][x],px=x*T,py=y*T,r=h(x,y);
c.fillStyle=t==0?(Math.sin(time*2+x+y)>.6?'#2f87b0':'#2873a0'):t==1?(r>.5?'#e3cf94':'#dbc487'):(r>.5?'#4f9a3a':'#468c33');c.fillRect(px,py,T,T);{const im=t==0?IMG.water:t==1?IMG.sand:IMG.grass;if(im)c.drawImage(im,px,py,T,T)}
if(t==2&&r>.6){c.fillStyle='#78bd55';c.fillRect(px+r*20,py+8,2,6);c.fillRect(px+r*14+6,py+18,2,5)}
if(t==0&&m[y][x]==0){const a=(y>0&&m[y-1][x]==1)||(y<H-1&&m[y+1][x]==1)||(x>0&&m[y][x-1]==1)||(x<W-1&&m[y][x+1]==1);if(a){c.fillStyle='#ffffffaa';c.fillRect(px+(time*10+r*30)%26,py+10,8,2)}}
if(t==3&&IMG.tree)c.drawImage(IMG.tree,px-16,py-40,T*2,T*2.2);else if(t==3){c.fillStyle='#00000040';c.fillRect(px+2,py+24,28,6);c.fillStyle='#5a3a1c';c.fillRect(px+12,py+16,8,14);c.fillStyle='#2d6a26';c.fillRect(px+2,py+2,28,18);c.fillStyle='#3f8a35';c.fillRect(px+5,py,22,14);c.fillStyle='#57a84a';c.fillRect(px+9,py+3,8,5)}}}
