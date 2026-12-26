import * as T from 'three'

/** Every surface of the town reads its light from numbers worked out ahead of time, so the whole night costs a phone about as much as a plain picture. */
export type Air = Record<'uTime' | 'uOn' | 'uWave' | 'uNear' | 'uFar' | 'uHole' | 'uHoleZ' | 'uFlash' | 'uFog' | 'uGlint', { value: unknown }>
export const air = (): Air => ({ uTime: { value: 0 }, uOn: { value: 1 }, uWave: { value: 9000 }, uNear: { value: 2000 }, uFar: { value: 5000 }, uHole: { value: new T.Vector3(0, 0, 0) }, uHoleZ: { value: 0 }, uFlash: { value: new T.Vector3() }, uFog: { value: new T.Color('#182C5E') }, uGlint: { value: 1 } })
export const COMMON = /* glsl */ `
uniform float uTime, uOn, uWave, uNear, uFar, uGlint; uniform vec3 uFlash, uFog;
const vec3 SKY = vec3(.078,.140,.355), MOO = vec3(.24,.37,.76), WARM = vec3(1.,.52,.185);
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float lamps(vec2 p){ float d = distance(p, vec2(1700.,1250.)); return uOn * smoothstep(d-60., d+160., uWave) * (1.+ .8*smoothstep(260.,0.,abs(uWave-d-140.))); }
vec3 film(vec3 c){ c += uFlash; vec3 x = 1.-exp(-c*1.42); return pow(mix(x, x*x*(3.-2.*x), .42), vec3(1./2.2)); }
vec3 haze(vec3 c, float d){ float f = smoothstep(uNear, uFar, d); return mix(c, uFog*(.8+.4*smoothstep(0.,2600.,uWave)), f*.94); }`
export const HOLE = /* glsl */ `
uniform vec3 uHole; uniform float uHoleZ;
void peek(float d){ if (uHole.z > 0. && d < uHoleZ){ float r = distance(gl_FragCoord.xy, uHole.xy)/uHole.z; if (r < 1.){ vec2 b = mod(floor(gl_FragCoord.xy), 4.); float t = mod(b.x*4.+b.y*7.+floor(b.x*.5)*3., 16.)/16.; if (t > smoothstep(.55,1.,r)-.12) discard; } } }`

export const solidMat = (a: Air, atlas: T.Texture, leaf = false) => new T.ShaderMaterial({
  uniforms: { ...a, map: { value: atlas } }, side: leaf ? T.DoubleSide : T.FrontSide,
  vertexShader: `${COMMON}
attribute vec4 aCol; attribute vec3 aLit; varying vec3 vC, vL, vN, vP; varying vec2 vU; varying float vK, vD, vW;
void main(){ vec4 w = modelMatrix*vec4(position,1.); ${leaf ? 'float sw = max(0., position.y-150.)*.012; w.x += sin(uTime*1.1+w.z*.01+position.x*.02)*sw*2.4; w.y += sin(uTime*1.7+position.x*.03)*sw;' : ''}
vP = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vC = pow(aCol.rgb, vec3(2.2)); vK = aCol.a*255.; vL = aLit*aLit*2.; vU = uv; vW = lamps(w.xz); vec4 q = viewMatrix*w; vD = -q.z; gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON}${HOLE}
uniform sampler2D map; varying vec3 vC, vL, vN, vP; varying vec2 vU; varying float vK, vD, vW;
void main(){ peek(vD); vec3 alb = vC*texture2D(map, vU).rgb, n = normalize(vN), v = normalize(cameraPosition-vP); ${leaf ? 'n *= gl_FrontFacing ? 1. : -1.;' : ''} float glow = 0.;
if (vK > 170.) glow = vK > 228. ? 2.1 : .9 + .55*sin(uTime*7.+vP.x*.3)*sin(uTime*4.3+vP.z*.4);
else if (vK > 121.) glow = smoothstep(.42,.75,dot(alb,vec3(.4,.5,.1)))*1.25;
else if (vK > 76.) { vec2 b = vec2(abs(n.x)>.6 ? vP.z : vP.x, vP.y)/vec2(19.,8.); float row = floor(b.y); b.x += .5*mod(row,2.); vec2 f = fract(b), w = fwidth(b)*1.3; float far = clamp(1.-max(w.x,w.y)*1.6,0.,1.); float m = min(smoothstep(0.,.07+w.x,f.x)*smoothstep(0.,.07+w.x,1.-f.x), smoothstep(0.,.15+w.y,f.y)); alb *= mix(1., (.82+.36*h21(vec2(floor(b.x),row)))*mix(.66,1.,m), far); }
float on = vK > 170. && vK < 228. ? 1. : vW, fr = pow(1.-max(0.,dot(n,v)),3.);
vec3 c = alb*((SKY*vL.x*1.15 + MOO*vL.y)*(1.-.4*min(1.,vL.z*on*1.5)) + WARM*vL.z*on*1.62) + alb*glow*on;
c += (MOO*.42*fr*(vL.x*.6+vL.y) + WARM*.16*fr*vL.z*on)*step(vK,121.);
${leaf ? 'c += alb*MOO*.35*vL.y;' : ''}
gl_FragColor = vec4(film(haze(c, vD)), 1.); }`
})

export const groundMat = (a: Air, cool: T.Texture, warm: T.Texture, r: { x0: number; z0: number; w: number; d: number }) => new T.ShaderMaterial({
  uniforms: { ...a, cool: { value: cool }, warm: { value: warm }, box: { value: new T.Vector4(r.x0, r.z0, r.w, r.d) } },
  vertexShader: `${COMMON} varying vec3 vP; varying float vD; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vec4 q = viewMatrix*w; vD = -q.z; gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON} uniform sampler2D cool, warm; uniform vec4 box; varying vec3 vP; varying float vD;
void main(){ vec2 u = (vP.xz-box.xy)/box.zw, m = clamp(u, vec2(.004), vec2(.996)); vec3 a = texture2D(cool, m).rgb, b = texture2D(warm, m).rgb; a *= a*2.; b *= b*2.; float on = lamps(vP.xz);
vec3 c = a*1.02*(1.-.42*min(1.,b.r*1.6*on)) + b*1.62*on; vec2 e = max(-u, u-1.); float far = smoothstep(0., .06, max(e.x, e.y));
if (uGlint > 0.) { vec2 g = vP.xz/4.2; vec2 id = floor(g); float h = h21(id); vec2 v = cameraPosition.xz-vP.xz; float ph = h*40. + v.x*.021 + v.y*.017 + uTime*.35; float s = step(.968,h)*pow(max(0.,sin(ph)),26.)*smoothstep(.5,.1,length(fract(g)-.5)); c += s*(a*9.+b*8.*on+.05)*uGlint*smoothstep(3200.,900.,vD); }
gl_FragColor = vec4(film(mix(haze(c, vD), uFog, far)), 1.); }`
})

/** Warm air under each lamp. */
export const coneMat = (a: Air) => new T.ShaderMaterial({ uniforms: { ...a }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  vertexShader: `${COMMON} varying float vH, vE, vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vec3 n = normalize(normal), v = normalize(cameraPosition-w.xyz); vE = pow(abs(dot(n,v)), 1.6); vH = uv.y; vW = lamps(w.xz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${COMMON} varying float vH, vE, vW; void main(){ gl_FragColor = vec4(vec3(1.,.62,.26)*vE*vH*vH*.2*vW, 1.); }` })

/** Soft lights in the air: lamps, bulbs, windows. */
export const glowMat = (a: Air, map: T.Texture) => new T.ShaderMaterial({ uniforms: { ...a, map: { value: map }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `${COMMON} attribute vec3 aC; attribute vec2 aS; uniform float k; varying vec3 c; varying float b; void main(){ c = aC; vec4 w = modelMatrix*vec4(position,1.); vec4 p = viewMatrix*w; float on = lamps(w.xz); b = aS.y > 1.5 ? .5+.5*sin(uTime*2.4+position.x*.7+position.z) : aS.y > .5 ? .8+.2*sin(uTime*9.+position.x)*sin(uTime*5.3) : .95+.05*sin(uTime*2.+position.x); if (aS.y < .5 || aS.y > 1.5) b *= on; b *= 1.-smoothstep(uNear*1.1, uFar*1.05, -p.z)*.8; gl_Position = projectionMatrix*p; gl_PointSize = min(aS.x*k/-p.z, 380.); }`,
  fragmentShader: `uniform sampler2D map; varying vec3 c; varying float b; void main(){ gl_FragColor = vec4(c*texture2D(map, gl_PointCoord).a*.5*b, 1.); }` })

/** Chimney smoke, tea steam and brazier sparks, moved by the graphics chip alone. */
export const puffMat = (a: Air, spark: boolean) => new T.ShaderMaterial({ uniforms: { ...a, k: { value: 1 } }, transparent: true, depthWrite: false, blending: spark ? T.AdditiveBlending : T.NormalBlending,
  vertexShader: `${COMMON} attribute vec3 aP; uniform float k; varying float vA, vS; void main(){ float t = fract(uTime*aP.y + aP.x), s = aP.x*6.283; vec3 q = position; ${spark ? 'q += vec3(sin(t*9.+s)*(6.+t*16.), t*t*30.+t*88., cos(t*7.+s*2.)*(5.+t*12.)); vA = (1.-t)*(.6+.4*sin(uTime*18.+s*7.)); float z = 9.*(1.-t*.6);' : 'q += vec3(-t*t*aP.z*1.5 + sin(t*5.+s)*t*aP.z*.14, t*aP.z*2.1, sin(t*4.+s*3.)*t*aP.z*.12); vA = smoothstep(0.,.15,t)*(1.-t)*(1.-t)*.42; float z = aP.z*(.34+t*1.25);'} vS = s; vec4 p = viewMatrix*vec4(q,1.); gl_Position = projectionMatrix*p; gl_PointSize = min(z*k/-p.z, 300.); }`,
  fragmentShader: `${COMMON} varying float vA, vS; void main(){ vec2 u = gl_PointCoord-.5; float d = length(u); ${spark ? 'gl_FragColor = vec4(vec3(1.,.55,.18)*smoothstep(.5,.05,d)*vA*1.5, 1.);' : 'float n = .5+.5*sin(u.x*11.+vS*3.)*sin(u.y*9.+vS*5.); float a = smoothstep(.5,.08,d+n*.09)*vA; gl_FragColor = vec4(film(vec3(.32,.42,.72)*.75+vec3(.16,.09,.03)*uOn), a);'} }` })

/** The picture on the tree plane, letting you see whoever stands behind it. */
export const treeMat = (a: Air, map: T.Texture) => new T.ShaderMaterial({ uniforms: { ...a, map: { value: map } }, transparent: true, vertexShader: `${COMMON} varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 q = viewMatrix*modelMatrix*vec4(position,1.); vD = -q.z; gl_Position = projectionMatrix*q; }`, fragmentShader: `${COMMON}${HOLE} uniform sampler2D map; varying vec2 vU; varying float vD; void main(){ peek(vD); vec4 t = texture2D(map, vU); t.a *= smoothstep(.05,.42,t.a); if (t.a < .04) discard; float l = dot(t.rgb, vec3(.35,.5,.15)), on = uOn*smoothstep(0.,260.,uWave); vec3 c = t.rgb*mix(vec3(.16,.24,.52), vec3(1.02,.98,.9), on) + t.rgb*smoothstep(.45,.8,l)*.35*on*(1.+.12*sin(uTime*2.2+vU.y*30.+vU.x*17.)); gl_FragColor = vec4(film(haze(c, vD)), t.a); }` })

export const skyMat = (a: Air) => new T.ShaderMaterial({ uniforms: { ...a }, side: T.BackSide, depthWrite: false, vertexShader: `varying vec3 vR; void main(){ vR = position; vec4 q = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = q.xyww; }`, fragmentShader: `${COMMON} varying vec3 vR;
void main(){ vec3 d = normalize(vR); float h = max(0., d.y); vec3 c = mix(uFog*(.72+.4*smoothstep(0.,2600.,uWave)), vec3(.007,.017,.070), smoothstep(0.,.42,h)); c += vec3(.42,.21,.10)*smoothstep(0.,2600.,uWave)*.13*exp(-h*15.);
vec3 m = normalize(vec3(.088,.265,-1.)); float a = acos(clamp(dot(d,m),-1.,1.)); float disc = smoothstep(.0505,.0485,a); vec2 q = (d.xy-m.xy)*20.; float mare = .86+.14*sin(q.x*3.1+1.)*sin(q.y*2.7) - .12*smoothstep(.5,.1,length(q-vec2(-.3,.25))); c = mix(c, vec3(2.1,1.95,1.55)*mare, disc); c += vec3(.38,.46,.78)*(.42*exp(-a*15.)+.085*exp(-a*4.));
vec2 g = vec2(atan(d.x,-d.z), d.y)*70.; vec2 id = floor(g); float s = h21(id); vec2 o = fract(g)-.5-.6*(vec2(h21(id+3.),h21(id+7.))-.5); c += step(.86,s)*smoothstep(.10,.0,length(o)/(.4+s))*(.55+.45*sin(uTime*(1.+3.*h21(id+9.))+s*50.))*vec3(.85,.92,1.2)*smoothstep(.03,.2,h)*(1.-disc);
float w = sin(d.x*5.+uTime*.05)+.5*sin(d.x*11.-uTime*.07); float band = exp(-pow((h-.26-.045*w)*9.,2.)); c += vec3(.05,.26,.24)*band*.24*(.6+.4*sin(d.x*34.+uTime*.3));
gl_FragColor = vec4(film(c), 1.); }` })
