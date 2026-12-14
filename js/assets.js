export const IMG={};
export const NAMES=['grass','sand','water','tree','chest','sign','pier','player','mira','bandit','boss'];
export const ready=Promise.all(NAMES.map(n=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[n]=i;r()};i.onerror=r;i.src='assets/'+n+'.png'})));
