/* The mission patch: drawn from the project's name and the chosen services, on the visitor's device only. */
import {DEG,rng,EN} from './base.js';
import {lids} from './eye.js';

const TAU=Math.PI*2,LIGHT='#F2F5FA',CYAN='#00D9FF',VIOLET='#7B61FF';
const hash=s=>{let h=2166136261;for(const ch of s){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return(h>>>0)%2147483646+1;};
export const KEYS=['identity','booklets','reels','editing','photo','digital'];

/* one small line drawing per service, in a 40-unit box around 0,0 */
const GLYPH={
  identity(c){lids(c,9,19);c.stroke();c.beginPath();c.arc(0,0,5.6,0,TAU);c.stroke();},
  booklets(c){c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(-8,-14,-17,-11);c.lineTo(-17,10);c.quadraticCurveTo(-8,7,0,12);c.quadraticCurveTo(8,7,17,10);c.lineTo(17,-11);c.quadraticCurveTo(8,-14,0,-9);c.lineTo(0,12);c.stroke();},
  reels(c){c.beginPath();c.roundRect(-10,-17,20,34,5);c.stroke();c.beginPath();c.moveTo(-3.5,-6);c.lineTo(6,0);c.lineTo(-3.5,6);c.closePath();c.fill();},
  editing(c){c.beginPath();[5,12,8,17,10,14,6].forEach((h,i)=>{const x=-15+i*5;c.moveTo(x,-h);c.lineTo(x,h);});c.stroke();},
  photo(c){c.beginPath();c.arc(0,0,16,0,TAU);c.stroke();for(let i=0;i<6;i++){const a=i*TAU/6;c.beginPath();c.moveTo(16*Math.cos(a),16*Math.sin(a));c.lineTo(7*Math.cos(a+1.25),7*Math.sin(a+1.25));c.stroke();}},
  digital(c){c.beginPath();c.moveTo(-9,-10);c.lineTo(-18,0);c.lineTo(-9,10);c.moveTo(9,-10);c.lineTo(18,0);c.lineTo(9,10);c.moveTo(3.5,-12);c.lineTo(-3.5,12);c.stroke();}
};
function fit(c,text,family,weight,max,from,min){
  let s=from;for(;s>min;s-=2){c.font=weight+' '+s+'px '+family;if(c.measureText(text).width<=max)break;}
  return s;
}
export function drawPatch(cv,{name,keys,date}){
  const c=cv.getContext('2d'),S=cv.width,title=name||(EN?'Your project':'مشروعك'),r=rng(hash(title)),acc=[CYAN,CYAN,VIOLET,LIGHT][Math.floor(r()*4)],turn=(r()-.5)*34;
  c.setTransform(S/1080,0,0,S/1080,0,0);c.clearRect(0,0,1080,1080);c.save();c.translate(540,540);
  /* woven edge */
  c.beginPath();c.arc(0,0,528,0,TAU);c.fillStyle='#0b1124';c.fill();
  for(let i=0;i<360;i++){const a=i*DEG;c.beginPath();c.moveTo(488*Math.cos(a),488*Math.sin(a));c.lineTo(526*Math.cos(a+.035),526*Math.sin(a+.035));c.lineWidth=7.4;c.strokeStyle=i%2?acc:(acc===LIGHT?'#c9d1e2':acc===CYAN?'#00b4d6':'#6549e6');c.stroke();}
  c.beginPath();c.arc(0,0,486,0,TAU);c.fillStyle='#121A2E';c.fill();c.lineWidth=2;c.strokeStyle='rgba(242,245,250,.16)';c.stroke();
  /* lettering round the rim */
  const txt='SPACE EYE  ·  VISION BEYOND ORBIT  ·  '+date+'  ·  ',R0=434;c.fillStyle=LIGHT;c.font='500 37px "Space Grotesk", sans-serif';c.textAlign='center';c.textBaseline='middle';
  const w=[...txt].map(ch=>c.measureText(ch).width),gap=(TAU*R0-w.reduce((a,b)=>a+b,0))/w.length;let at=-Math.PI*.82;
  [...txt].forEach((ch,i)=>{const st=(w[i]+gap)/R0;at+=st/2;c.save();c.rotate(at+Math.PI/2);c.translate(0,-R0);c.fillText(ch,0,2);c.restore();at+=st/2;});
  /* the sky inside */
  c.beginPath();c.arc(0,0,388,0,TAU);c.save();c.clip();
  let g=c.createRadialGradient(0,-120,40,0,0,420);g.addColorStop(0,'#16224a');g.addColorStop(.6,'#0A0E1C');g.addColorStop(1,'#070a15');c.fillStyle=g;c.fillRect(-400,-400,800,800);
  for(let i=0;i<130;i++){const a=r()*TAU,d=Math.sqrt(r())*386,z=.8+r()*r()*3.4;c.globalAlpha=.25+r()*.7;c.fillStyle=r()<.12?CYAN:LIGHT;c.beginPath();c.arc(d*Math.cos(a),d*Math.sin(a),z,0,TAU);c.fill();}
  c.globalAlpha=1;
  g=c.createRadialGradient(0,760,540,0,760,680);g.addColorStop(0,'#0d1530');g.addColorStop(.86,'#101b3a');g.addColorStop(.875,CYAN);g.addColorStop(.9,'rgba(0,217,255,.3)');g.addColorStop(1,'rgba(0,217,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,760,680,0,TAU);c.fill();
  c.restore();c.lineWidth=3;c.strokeStyle='rgba(242,245,250,.55)';c.beginPath();c.arc(0,0,388,0,TAU);c.stroke();
  /* orbits: three, with room for six satellites */
  const cy=-92,rx=232,ry=92,an=[118+turn,62+turn,-4+turn];c.save();c.translate(0,cy);
  an.forEach((d,i)=>{c.save();c.rotate(d*DEG);c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.lineWidth=3.4;c.strokeStyle=LIGHT;c.globalAlpha=.62;c.stroke();c.restore();});c.globalAlpha=1;
  /* the eye: its iris pattern belongs to this name */
  lids(c,92,168);c.fillStyle='#0A0E1C';c.fill();c.save();c.clip();
  const n=26+Math.floor(r()*30),k1=.42+r()*.2,k2=.74+r()*.14;g=c.createRadialGradient(0,0,8,0,0,84);g.addColorStop(0,acc);g.addColorStop(.5,acc===CYAN?'#0a5f80':acc===VIOLET?'#33278a':'#6b7896');g.addColorStop(1,'#0A0E1C');c.fillStyle=g;c.beginPath();c.arc(0,0,84,0,TAU);c.fill();
  c.strokeStyle=LIGHT;for(let i=0;i<n;i++){const a=i*TAU/n,l=84*(k1+r()*(k2-k1));c.globalAlpha=.3+r()*.5;c.lineWidth=1.4+r()*2;c.beginPath();c.moveTo(34*Math.cos(a),34*Math.sin(a));c.lineTo(l*Math.cos(a+.06),l*Math.sin(a+.06));c.stroke();}
  c.globalAlpha=1;c.lineWidth=3.4;c.beginPath();c.arc(0,0,84,0,TAU);c.stroke();c.fillStyle='#070a15';c.beginPath();c.arc(0,0,28,0,TAU);c.fill();c.fillStyle=LIGHT;c.beginPath();c.arc(-11,-12,7,0,TAU);c.fill();c.restore();
  lids(c,92,168);c.lineWidth=5;c.strokeStyle=LIGHT;c.lineJoin='round';c.stroke();
  /* every chosen service is a satellite at one end of an orbit */
  c.lineCap='round';
  KEYS.forEach((key,i)=>{
    const d=(an[i%3]+(i<3?180:0))*DEG,x=rx*Math.cos(d),y=rx*Math.sin(d);
    if(!keys.includes(key)){c.beginPath();c.arc(x,y,5,0,TAU);c.fillStyle='rgba(242,245,250,.5)';c.fill();return;}
    c.save();c.translate(x,y);c.beginPath();c.arc(0,0,45,0,TAU);c.fillStyle='#0A0E1C';c.fill();c.lineWidth=4;c.strokeStyle=CYAN;c.stroke();c.scale(1.3,1.3);c.lineWidth=2.5;c.strokeStyle=c.fillStyle=LIGHT;GLYPH[key](c);c.restore();
  });
  c.restore();
  /* the name */
  const ar=/[\u0600-\u06ff]/.test(title),fam=ar?'Kufam, "IBM Plex Sans Arabic", sans-serif':'"Space Grotesk", sans-serif',wt=ar?800:700;c.direction=ar?'rtl':'ltr';c.textAlign='center';c.textBaseline='middle';c.fillStyle=name?LIGHT:'rgba(242,245,250,.55)';
  let lines=[title];
  if(fit(c,title,fam,wt,560,86,44)<=46&&/\s/.test(title)){const p=title.split(/\s+/);let best=0,bd=1e9;for(let i=1;i<p.length;i++){const d=Math.abs(p.slice(0,i).join(' ').length-p.slice(i).join(' ').length);if(d<bd){bd=d;best=i;}}lines=[p.slice(0,best).join(' '),p.slice(best).join(' ')];}
  if(lines.length===1){const s=fit(c,title,fam,wt,560,86,24);c.font=wt+' '+s+'px '+fam;c.fillText(title,0,232,580);}
  else{const s=Math.min(fit(c,lines[0],fam,wt,580,62,24),fit(c,lines[1],fam,wt,500,62,24));c.font=wt+' '+s+'px '+fam;c.fillText(lines[0],0,206,600);c.fillText(lines[1],0,206+s*1.24,520);}
  c.restore();
}
