/* The sky over Baghdad: where the stars, the Moon and the bright planets are at a given moment.
   Low-precision formulas (a fraction of a degree), which is finer than the eye can tell on a screen. */
export const RAD=Math.PI/180,LAT=33.3152,LON=44.3661;
const sin=Math.sin,cos=Math.cos,mod=(a,b)=>((a%b)+b)%b;
export const days=ms=>ms/864e5+2440587.5-2451545;                         /* days since J2000 */
export const lst=d=>mod(280.46061837+360.98564736629*d+LON,360)*RAD;      /* local sidereal time */
export const vec=(ra,de)=>[cos(de)*cos(ra),cos(de)*sin(ra),sin(de)];
/* equatorial unit vector -> [east, north, up] */
const SL=sin(LAT*RAD),CL=cos(LAT*RAD);
export function local(v,th){const c=cos(th),s=sin(th),x=v[0]*c+v[1]*s;return[v[1]*c-v[0]*s,v[2]*CL-x*SL,v[2]*SL+x*CL];}
export const azalt=p=>[mod(Math.atan2(p[0],p[1])/RAD,360),Math.asin(Math.max(-1,Math.min(1,p[2])))/RAD];
const ecl=(d,l,b)=>{const e=(23.4393-3.563e-7*d)*RAD,x=cos(b)*cos(l),y=cos(b)*sin(l),z=sin(b);return[x,y*cos(e)-z*sin(e),y*sin(e)+z*cos(e)];};
export function sun(d){const g=(357.5291+.98560028*d)*RAD,l=(280.459+.98564736*d)*RAD+(1.915*sin(g)+.02*sin(2*g))*RAD;return ecl(d,l,0);}
export function moon(d){
  const L=218.316+13.176396*d,M=(134.963+13.064993*d)*RAD,F=(93.272+13.22935*d)*RAD,D=(297.85+12.190749*d)*RAD,G=(357.529+.98560028*d)*RAD;
  const l=(L+6.289*sin(M)-1.274*sin(M-2*D)+.658*sin(2*D)-.186*sin(G)-.114*sin(2*F)+.214*sin(2*M))*RAD,b=(5.128*sin(F)+.281*sin(M+F)-.278*sin(F-M)-.173*sin(F-2*D))*RAD;
  return ecl(d,l,b);
}
/* Keplerian elements of the planets (a, e, I, L, long. of perihelion, node) and their change per century */
const EL={
  earth:[1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0,.00000562,-.00004392,-.01294668,35999.37244981,.32327364,0],
  venus:[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255,.0000039,-.00004107,-.0007889,58517.81538729,.00268329,-.27769418],
  mars:[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891,.00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343],
  jupiter:[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909,-.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106],
  saturn:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448,-.0012506,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794]
};
function helio(p,d){
  const T=d/36525,k=EL[p],q=i=>k[i]+k[i+6]*T,a=q(0),e=q(1),I=q(2)*RAD,w=q(4),O=q(5)*RAD,M=mod(q(3)-w+180,360)-180,om=(w-q(5))*RAD;
  let E=M*RAD;for(let i=0;i<7;i++)E-=(E-e*sin(E)-M*RAD)/(1-e*cos(E));
  const x=a*(cos(E)-e),y=a*Math.sqrt(1-e*e)*sin(E);
  return[(cos(om)*cos(O)-sin(om)*sin(O)*cos(I))*x+(-sin(om)*cos(O)-cos(om)*sin(O)*cos(I))*y,(cos(om)*sin(O)+sin(om)*cos(O)*cos(I))*x+(-sin(om)*sin(O)+cos(om)*cos(O)*cos(I))*y,sin(om)*sin(I)*x+cos(om)*sin(I)*y];
}
export function planet(p,d){const a=helio(p,d),b=helio('earth',d),v=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],r=Math.hypot(...v);return ecl(d,Math.atan2(v[1],v[0]),Math.asin(v[2]/r));}
