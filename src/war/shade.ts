import * as T from 'three'
import type { Mood } from './look'
import type { Fx } from './quality'

/**
 * Every surface of the town reads its light from numbers worked out ahead of time; on top of that come the things that must answer the camera
 * or the players: fine relief, wet and icy highlights, moving shadows, tracks. Colours stay linear until the engine's own ACES curve.
 */
export type Air = Record<'uTime' | 'uOn' | 'uWave' | 'uNear' | 'uFar' | 'uHole' | 'uHoleZ' | 'uFlash' | 'uFog' | 'uGrain' | 'uTrk' | 'uEnv' | 'uEnvOn' | 'uShM' | 'uSh' | 'uShOn' | 'uSurf' | 'uBox' | 'uTrkBox' | 'SKY' | 'MOO' | 'WARM' | 'MOONV' | 'uTop' | 'uRim' | 'uTone' | 'uDay' | 'uAur', { value: unknown }>
const dot1 = () => { const t = new T.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); t.needsUpdate = true; return t }, v3 = (a: number[]) => ({ value: new T.Vector3(...(a as [number, number, number])) })
export const air = (m: Mood): Air => ({ uTime: { value: 0 }, uOn: { value: m.on }, uWave: { value: 9000 }, uNear: { value: 2000 }, uFar: { value: 5000 }, uHole: { value: new T.Vector3(0, 0, 0) }, uHoleZ: { value: 0 }, uFlash: { value: new T.Vector3() }, uFog: { value: new T.Color(m.fog) }, uGrain: { value: dot1() }, uTrk: { value: null }, uTrkBox: { value: new T.Vector4(0, 0, 1, 1) }, uEnv: { value: null }, uEnvOn: { value: 0 }, uShM: { value: new T.Matrix4() }, uSh: { value: null }, uShOn: { value: 0 }, uSurf: { value: null }, uBox: { value: new T.Vector4() }, SKY: v3(m.sky), MOO: v3(m.moo), WARM: v3(m.warm), MOONV: { value: new T.Vector3(...m.moon).normalize() }, uTop: v3(m.top), uRim: v3(m.rim), uTone: v3(m.tone), uDay: { value: m.day }, uAur: { value: m.aurora } })
export const defs = (fx: Fx) => { const d: Record<string, string> = {}; for (const [k, v] of Object.entries(fx)) if (v) d['FX_' + k.toUpperCase()] = ''; return d }
/** Ends every shader: engine tone curve, then the screen's colour space. Off, it is the older hand-made curve, kept for comparison. */
export const OUT = `
#ifdef FX_ACES
#include <tonemapping_fragment>
#include <colorspace_fragment>
#else
gl_FragColor.rgb = film(gl_FragColor.rgb);
#endif
`
export const COMMON = /* glsl */ `
uniform float uTime, uOn, uWave, uNear, uFar, uEnvOn, uShOn; uniform vec3 uFlash, uFog; uniform vec4 uBox, uTrkBox;
uniform vec3 SKY, MOO, WARM, MOONV, uTone;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float lamps(vec2 p){ float d = distance(p, vec2(1700.,1250.)); return uOn * smoothstep(d-60., d+160., uWave) * (1.+ .8*smoothstep(260.,0.,abs(uWave-d-140.))); }
vec3 film(vec3 c){ vec3 x = 1.-exp(-c*1.42); return pow(mix(x, x*x*(3.-2.*x), .42), vec3(1./2.2)); }
vec3 lit(vec3 c){ return c + uFlash; }
/* Air: thickens with distance, and near the ground more than above it (the integral of an exponential layer along the ray). Players get a thinner veil. */
float veil(vec3 p, vec3 eye, float d){ float f = smoothstep(uNear, uFar, d);
#ifdef FX_HAZE
float dy = eye.y-p.y, H = 150.; float layer = abs(dy) < 1. ? exp(-max(p.y,0.)/H) : H/dy*(exp(-max(p.y,0.)/H)-exp(-max(eye.y,0.)/H)); f = 1.-(1.-f)*exp(-max(0.,d-uNear*.82)*layer*.0011);
#endif
return f; }
vec3 haze(vec3 c, float f){ return mix(c, uFog*(.8+.4*smoothstep(0.,2600.,uWave)), f*.94); }`
export const HOLE = /* glsl */ `
uniform vec3 uHole; uniform float uHoleZ;
void peek(float d){ if (uHole.z > 0. && d < uHoleZ){ float r = distance(gl_FragCoord.xy, uHole.xy)/uHole.z; if (r < 1.){ vec2 b = mod(floor(gl_FragCoord.xy), 4.); float t = mod(b.x*4.+b.y*7.+floor(b.x*.5)*3., 16.)/16.; if (t > smoothstep(.55,1.,r)-.12) discard; } } }`
/** The moon's shadow of whoever moves, wider and softer the further it falls from the feet. */
export const SHADOW = /* glsl */ `
#ifdef FX_SHADOW
uniform highp sampler2D uSh; uniform mat4 uShM;
float moonSeen(vec3 p){ if (uShOn < .5) return 1.; vec3 q = (uShM*vec4(p,1.)).xyz; if (q.x < .01 || q.y < .01 || q.x > .99 || q.y > .99) return 1.; float a = h21(gl_FragCoord.xy)*6.283, s = 0., z = q.z-.0016, first = max(0., z-texture2D(uSh, q.xy).r)*3000., r = (1.1+min(first*.018,3.4))/1024.; for (int i = 0; i < 9; i++){ float t = (float(i)+.5)/9.; vec2 o = vec2(cos(a),sin(a))*sqrt(t)*r; a += 2.39996; s += step(z, texture2D(uSh, q.xy+o).r); } vec2 e = min(q.xy, 1.-q.xy); return mix(1., s/9., smoothstep(0.,.06,min(e.x,e.y))); }
#else
float moonSeen(vec3 p){ return 1.; }
#endif
`
const ENV = /* glsl */ `
#ifdef FX_ENV
uniform samplerCube uEnv; vec3 around(vec3 d, float rough){ return textureLod(uEnv, d, rough*6.).rgb; }
#endif
float ggx(float nh, float r){ float a = r*r, a2 = a*a, k = nh*nh*(a2-1.)+1.; return a2/(3.1416*k*k); }`

export const solidMat = (a: Air, atlas: T.Texture, fx: Fx, leaf = false, /** many copies turned every way: the moon is worked out on the spot */ live: number | false = false) => new T.ShaderMaterial({
  uniforms: { ...a, map: { value: atlas } }, defines: defs(fx), side: leaf ? T.DoubleSide : T.FrontSide,
  vertexShader: `${COMMON}
attribute vec4 aCol; attribute vec3 aLit; varying vec3 vC, vL, vN, vP; varying vec2 vU; varying float vK, vD, vW, vF;
void main(){ mat4 mm = modelMatrix;
#ifdef USE_INSTANCING
mm = mm*instanceMatrix;
#endif
vec4 w = mm*vec4(position,1.); ${leaf ? 'float sw = max(0., position.y-150.)*.012; w.x += sin(uTime*1.1+w.z*.01+position.x*.02)*sw*2.4; w.y += sin(uTime*1.7+position.x*.03)*sw;' : ''}
vP = w.xyz; vN = normalize(mat3(mm)*normal); vC = pow(aCol.rgb, vec3(2.2)); vK = aCol.a*255.; vL = aLit*aLit*2.; ${live ? 'vL.y *= 1.5*max(0., dot(vN, MOONV));' : ''} vU = uv; vW = lamps(w.xz); vec4 q = viewMatrix*w; vD = -q.z; vF = veil(vP, cameraPosition, vD); gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON}${HOLE}${SHADOW}${ENV}
uniform sampler2D map, uGrain; varying vec3 vC, vL, vN, vP; varying vec2 vU; varying float vK, vD, vW, vF;
void main(){ ${live ? `if (vD < ${live.toFixed(0)}. && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715)))) > smoothstep(${(live * 0.42).toFixed(0)}.,${live.toFixed(0)}.,vD)) discard; peek(vD);` : 'peek(vD);'} vec3 alb = vC*texture2D(map, vU).rgb, n = normalize(vN), v = normalize(cameraPosition-vP); ${leaf ? 'n *= gl_FrontFacing ? 1. : -1.;' : ''} float glow = 0., rough = .9; bool snow = vK > 46. && vK < 54., gloss = vK > 56. && vK < 70., cloth = vK > 76. && vK < 90.;
if (vK > 170.) glow = vK > 228. ? 1.7 : .8 + .5*sin(uTime*7.+vP.x*.3)*sin(uTime*4.3+vP.z*.4);
else if (vK > 121.) glow = smoothstep(.42,.75,dot(alb,vec3(.4,.5,.1)))*1.1;
else if (vK > 94.) { vec2 b = vec2(abs(n.x)>.6 ? vP.z : vP.x, vP.y)/vec2(19.,8.); float row = floor(b.y); b.x += .5*mod(row,2.); vec2 f = fract(b), w = fwidth(b)*1.3; float far = clamp(1.-max(w.x,w.y)*1.6,0.,1.); float m = min(smoothstep(0.,.07+w.x,f.x)*smoothstep(0.,.07+w.x,1.-f.x), smoothstep(0.,.15+w.y,f.y)); alb *= mix(1., (.82+.36*h21(vec2(floor(b.x),row)))*mix(.66,1.,m), far); }
#ifdef FX_GRAIN
if (snow) { vec2 g = texture2D(uGrain, (n.y > .5 ? vP.xz : vP.xy)/118.).xy-.5; n = normalize(n + vec3(g.x,0.,g.y)*.8*smoothstep(3000.,900.,vD)); }
#endif
float on = vK > 170. && vK < 228. ? 1. : vW, nv = max(0.,dot(n,v)), fr = pow(1.-nv,3.), sh = moonSeen(vP), relief = snow ? clamp(1.+(dot(n,MOONV)-dot(normalize(vN),MOONV))*1.6, .3, 1.9) : 1.;
vec3 c = alb*((SKY*vL.x*1.15 + MOO*vL.y*relief*mix(.34,1.,sh))*(1.-.4*min(1.,vL.z*on*1.5)) + WARM*vL.z*on*1.62) + alb*glow*on;
c += (MOO*.42*fr*(vL.x*.6+vL.y*sh) + WARM*.16*fr*vL.z*on)*step(vK,121.);
#ifdef FX_THIN
/* thin cloth and leaves let some of the light behind them through (an approximation: no thickness is traced) */
if (cloth) { float back = max(0., dot(-n, MOONV)); c += alb*(MOO*back*.9*(.35+vL.x) + WARM*vL.z*on*.55); }
if (snow) c += vec3(.018,.050,.105)*(1.-vL.y*.6)*vL.x;
${leaf ? 'c += alb*vec3(.9,1.15,.7)*(MOO*.55*vL.y + WARM*.5*vL.z*on);' : ''}
#endif
#ifdef FX_GLOSS
if (gloss) { rough = .3; float s = ggx(max(0.,dot(n,normalize(v+MOONV))), rough); c += MOO*s*.10*vL.y*sh;
#ifdef FX_ENV
c += around(reflect(-v,n), rough)*mix(alb*1.1, vec3(1.), .25+.6*pow(1.-nv,5.))*uEnvOn*.75*(.3+.7*vL.x);
#endif
}
#endif
gl_FragColor = vec4(haze(lit(c), vF), 1.); ${OUT} }`
})

export const groundMat = (a: Air, cool: T.Texture, warm: T.Texture, fx: Fx) => new T.ShaderMaterial({
  uniforms: { ...a, cool: { value: cool }, warm: { value: warm } }, defines: defs(fx),
  vertexShader: `${COMMON} uniform sampler2D uSurf, warm; varying vec3 vP; varying float vD; varying vec2 vLamp; void main(){ vec4 w = modelMatrix*vec4(position,1.); vLamp = vec2(0.);
#ifdef FX_GRAIN
{ vec2 u = clamp((w.xz-uBox.xy)/uBox.zw, vec2(.004), vec2(.996)), q = 90./uBox.zw; vec3 k = vec3(.34); float w0 = dot(textureLod(warm, u, 3.5).rgb, k); vLamp = (vec2(dot(textureLod(warm, u+vec2(q.x,0.), 3.5).rgb, k), dot(textureLod(warm, u+vec2(0.,q.y), 3.5).rgb, k)) - w0)/max(w0,.12); }
#endif
#ifdef FX_RELIEF
vec2 u = (w.xz-uBox.xy)/uBox.zw; if (u.x > 0. && u.y > 0. && u.x < 1. && u.y < 1.) w.y += texture2D(uSurf, u).r*20.;
#endif
vP = w.xyz; vec4 q = viewMatrix*w; vD = -q.z; gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON}${SHADOW}${ENV} uniform sampler2D cool, warm, uSurf, uGrain, uTrk; varying vec3 vP; varying float vD; varying vec2 vLamp;
void main(){ vec2 u = (vP.xz-uBox.xy)/uBox.zw, m = clamp(u, vec2(.004), vec2(.996)); vec3 a = texture2D(cool, m).rgb, b; a *= a*2.*vec3(.88,.97,1.10); float on = lamps(vP.xz), near = smoothstep(3400.,900.,vD); vec3 v = normalize(cameraPosition-vP), n = vec3(0.,1.,0.), s = texture2D(uSurf, m).rgb; float rough = s.g, reach = s.b, ice = smoothstep(.40,.22,rough), powder = 0., sunk = 0.; vec2 g = vec2(0.);
#ifdef FX_GRAIN
/* powder: two sizes of the same fine relief, gone on ice and in the distance */
g += ((texture2D(uGrain, vP.xz/171.).xy-.5)*.62 + (texture2D(uGrain, vP.zx/47.+.37).xy-.5)*.55)*near*(1.-ice*.86)*(.45+.55*rough);
#endif
#ifdef FX_TRACKS
{ vec2 t = (vP.xz-uTrkBox.xy)/uTrkBox.zw; if (t.x > 0. && t.y > 0. && t.x < 1. && t.y < 1.) { vec2 e = 4./uTrkBox.zw; vec2 k = texture2D(uTrk, t).rg, kx = texture2D(uTrk, t+vec2(e.x,0.)).rg, kz = texture2D(uTrk, t+vec2(0.,e.y)).rg; sunk = k.r*(1.-ice); powder = k.g; g += (vec2(kx.r-k.r, kz.r-k.r)*-5.2*(1.-ice) + vec2(kx.g-k.g, kz.g-k.g)*2.4)*-1.; } }
#endif
n = normalize(vec3(g.x, 1., g.y)); b = texture2D(warm, m).rgb; b *= b*2.;
#ifdef FX_GRAIN
// a grain that faces a lamp is brighter; which way the light lies is worked out per corner of the ground mesh, not per pixel
b *= clamp(1.+dot(n.xz, vLamp)*3.2, .72, 1.34);
#endif
 float ml = max(0., dot(n, MOONV))/MOONV.y, sh = moonSeen(vP);
vec3 pale = a + vec3(.08,.11,.19)*powder; a = mix(a, max(a, SKY*1.03+MOO*.44*reach), powder*.75); b *= 1.+powder*ice*.8; ice *= 1.-powder; rough = mix(rough, .95, powder);
a *= mix(1., clamp(ml, .25, 2.), .35+.65*reach); a *= mix(1., .24, (1.-sh)*reach); b *= mix(1., .74, 1.-sh); a *= mix(vec3(1.), vec3(.52,.61,.82), sunk); b *= 1.-.30*sunk;
vec3 c = a*1.10*(1.-.42*min(1.,b.r*1.6*on)) + b*1.62*on; vec2 e = max(-u, u-1.); float far = smoothstep(0., .06, max(e.x, e.y)), nv = max(0., dot(n, v));
#ifdef FX_THIN
c += vec3(.010,.030,.066)*(1.-ice)*(1.-reach*.7)*(1.-sunk*.5);
#endif
#ifdef FX_GLOSS
float shine = ice*.95 + smoothstep(.8,.42,rough)*.9; if (shine > .02) { float D = ggx(max(0., dot(n, normalize(v+MOONV))), max(.10,rough)); c += MOO*min(D,9.)*(.020+.055*ice+.03*(1.-rough))*reach*sh*(1.-far);
#ifdef FX_ENV
float F = .035+.965*pow(1.-nv,5.); c += around(reflect(-v, normalize(vec3(g.x*.35,1.,g.y*.35))), rough)*F*shine*uEnvOn;
#endif
}
#endif
#ifndef FX_LOWGLINT
{ vec2 q = vP.xz/4.2; vec2 id = floor(q); float h = h21(id); vec2 w = cameraPosition.xz-vP.xz; float ph = h*40. + w.x*.021 + w.y*.017 + uTime*.35; float k = step(.968,h)*pow(max(0.,sin(ph)),26.)*smoothstep(.5,.1,length(fract(q)-.5)); c += k*(a*9.+b*8.*on+.05)*(1.-ice)*(1.-sunk)*smoothstep(3200.,900.,vD); }
#endif
gl_FragColor = vec4(mix(haze(lit(c), veil(vP, cameraPosition, vD)), uFog, far), 1.); ${OUT} }`
})

/** Warm air under each lamp: a painted shaft, not a traced one. */
export const coneMat = (a: Air) => new T.ShaderMaterial({ uniforms: { ...a }, toneMapped: false, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  vertexShader: `${COMMON} varying float vH, vE, vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vec3 n = normalize(normal), v = normalize(cameraPosition-w.xyz); vE = pow(abs(dot(n,v)), 1.6); vH = uv.y; vW = lamps(w.xz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${COMMON} varying float vH, vE, vW; void main(){ gl_FragColor = vec4(vec3(1.,.62,.26)*vE*vH*vH*.2*vW, 1.); }` })

/** Soft lights in the air: lamps, bulbs, windows. */
export const glowMat = (a: Air, map: T.Texture) => new T.ShaderMaterial({ uniforms: { ...a, map: { value: map }, k: { value: 1 } }, toneMapped: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `${COMMON} attribute vec3 aC; attribute vec2 aS; uniform float k; varying vec3 c; varying float b; void main(){ c = aC; vec4 w = modelMatrix*vec4(position,1.); vec4 p = viewMatrix*w; float on = lamps(w.xz); b = aS.y > 1.5 ? .5+.5*sin(uTime*2.4+position.x*.7+position.z) : aS.y > .5 ? .8+.2*sin(uTime*9.+position.x)*sin(uTime*5.3) : .95+.05*sin(uTime*2.+position.x); if (aS.y < .5 || aS.y > 1.5) b *= on; b *= 1.-smoothstep(uNear*1.1, uFar*1.05, -p.z)*.8; gl_Position = projectionMatrix*p; gl_PointSize = min(aS.x*k/-p.z, 380.); }`,
  fragmentShader: `uniform sampler2D map; varying vec3 c; varying float b; void main(){ gl_FragColor = vec4(c*texture2D(map, gl_PointCoord).a*.5*b, 1.); }` })

/** Chimney smoke, tea steam and brazier sparks, moved by the graphics chip alone. */
export const puffMat = (a: Air, spark: boolean) => new T.ShaderMaterial({ uniforms: { ...a, k: { value: 1 } }, toneMapped: false, transparent: true, depthWrite: false, blending: spark ? T.AdditiveBlending : T.NormalBlending,
  vertexShader: `${COMMON} attribute vec3 aP; uniform float k; varying float vA, vS; void main(){ float t = fract(uTime*aP.y + aP.x), s = aP.x*6.283; vec3 q = position; ${spark ? 'q += vec3(sin(t*9.+s)*(6.+t*16.), t*t*30.+t*88., cos(t*7.+s*2.)*(5.+t*12.)); vA = (1.-t)*(.6+.4*sin(uTime*18.+s*7.)); float z = 9.*(1.-t*.6);' : 'q += vec3(-t*t*aP.z*1.5 + sin(t*5.+s)*t*aP.z*.14, t*aP.z*2.1, sin(t*4.+s*3.)*t*aP.z*.12); vA = smoothstep(0.,.15,t)*(1.-t)*(1.-t)*.42; float z = aP.z*(.34+t*1.25);'} vS = s; vec4 p = viewMatrix*vec4(q,1.); gl_Position = projectionMatrix*p; gl_PointSize = min(z*k/-p.z, 300.); }`,
  fragmentShader: `${COMMON} varying float vA, vS; void main(){ vec2 u = gl_PointCoord-.5; float d = length(u); ${spark ? 'gl_FragColor = vec4(vec3(1.,.55,.18)*smoothstep(.5,.05,d)*vA*1.5, 1.);' : 'float n = .5+.5*sin(u.x*11.+vS*3.)*sin(u.y*9.+vS*5.); float a = smoothstep(.5,.08,d+n*.09)*vA; gl_FragColor = vec4(film(vec3(.32,.42,.72)*uTone*.75+vec3(.16,.09,.03)*uOn), a);'} }` })

/** The picture on the tree plane, letting you see whoever stands behind it. */
export const treeMat = (a: Air, map: T.Texture, fx: Fx) => new T.ShaderMaterial({ uniforms: { ...a, map: { value: map } }, defines: defs(fx), transparent: true, vertexShader: `${COMMON} varying vec2 vU; varying float vD; varying vec3 vP; void main(){ vU = uv; vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vec4 q = viewMatrix*w; vD = -q.z; gl_Position = projectionMatrix*q; }`, fragmentShader: `${COMMON}${HOLE} uniform sampler2D map; varying vec2 vU; varying float vD; varying vec3 vP; void main(){ peek(vD); vec4 t = texture2D(map, vU); t.a *= smoothstep(.05,.42,t.a); if (t.a < .04) discard; float l = dot(t.rgb, vec3(.35,.5,.15)), on = uOn*smoothstep(0.,260.,uWave); vec3 c = t.rgb*mix(vec3(.16,.24,.52)*uTone, vec3(1.02,.98,.9), max(on, uTone.x-1.4))*1.15 + t.rgb*smoothstep(.45,.8,l)*.35*on*(1.+.12*sin(uTime*2.2+vU.y*30.+vU.x*17.)); gl_FragColor = vec4(haze(lit(c), veil(vP, cameraPosition, vD)), t.a); ${OUT} }` })

export const skyMat = (a: Air, fx: Fx) => new T.ShaderMaterial({ uniforms: { ...a }, defines: defs(fx), side: T.BackSide, depthWrite: false, vertexShader: `varying vec3 vR; void main(){ vR = position; vec4 q = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = q.xyww; }`, fragmentShader: `${COMMON} uniform vec3 uTop, uRim; uniform float uDay, uAur; varying vec3 vR;
float sn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x), f.y); }
void main(){ vec3 d = normalize(vR); float h = max(0., d.y), town = smoothstep(0.,2600.,uWave); vec3 c = mix(uFog*(.80+.4*town), uTop, smoothstep(0.,.46,h));
/* the last or the first of the sun low on one side, and the glow of the place itself above the roofs */
float west = .5+.5*dot(normalize(d.xz+1e-5), normalize(vec2(-.72,-.70))); c += uRim*(.42*exp(-h*9.)*pow(west,4.)*(.6+uDay) + .12*town*exp(-h*15.)) + (SKY+MOO)*.12*exp(-h*3.6)*west;
vec3 m = normalize(vec3(.088,.265,-1.)); float a = acos(clamp(dot(d,m),-1.,1.)), disc = smoothstep(.0505,.0485,a); vec2 q = (d.xy-m.xy)*20.;
if (uDay > .5) { /* a sun behind thin cloud */ c += uRim*(.75*exp(-a*7.)+.30*exp(-a*2.2)); c = mix(c, vec3(3.2,2.35,1.35), smoothstep(.062,.046,a)); vec2 u = d.xz/max(.12,h+.10); float n = sn(u*1.1+uTime*.008)*.55+sn(u*2.6-uTime*.006)*.3+sn(u*6.)*.15; c = mix(c, mix(vec3(.98,.70,.62), vec3(1.25,1.05,.86), n), smoothstep(.50,.78,n)*smoothstep(.02,.16,h)*.72); }
else { float mare = .86+.14*sin(q.x*3.1+1.)*sin(q.y*2.7) - .16*smoothstep(.55,.1,length(q-vec2(-.3,.25))) - .10*smoothstep(.4,.1,length(q-vec2(.35,-.3))); c = mix(c, vec3(1.55,1.42,1.12)*mare, disc); c += vec3(.38,.46,.78)*(.36*exp(-a*15.)+.075*exp(-a*4.));
vec2 g = vec2(atan(d.x,-d.z), d.y)*70.; vec2 id = floor(g); float s = h21(id); vec2 o = fract(g)-.5-.6*(vec2(h21(id+3.),h21(id+7.))-.5); c += step(.86,s)*smoothstep(.10,.0,length(o)/(.4+s))*(.55+.45*sin(uTime*(1.+3.*h21(id+9.))+s*50.))*vec3(.85,.92,1.2)*smoothstep(.06,.26,h)*(1.-disc); }
if (uAur > 0.) for (int i = 0; i < 2; i++) { float k = float(i), w = sin(d.x*5.+uTime*.05+k*2.)+.5*sin(d.x*11.-uTime*.07+k), y = h-.24-k*.13-.05*w, ray = .55+.45*sin(d.x*(34.+k*17.)+uTime*.3+w*3.); c += mix(vec3(.05,.62,.40), vec3(.36,.16,.62), smoothstep(0.,.2,y))*(exp(-max(0.,y)*9.)*smoothstep(-.03,.0,y))*ray*.20*uAur*(1.-disc)*(1.-k*.45); }
gl_FragColor = vec4(lit(c), 1.); ${OUT} }` })
