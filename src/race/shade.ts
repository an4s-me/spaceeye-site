import * as T from 'three'
import type { Fx } from '../war/quality'
import { COMMON, defs, OUT, type Air } from '../war/shade'
/** The road is drawn from numbers, not from a stretched picture: it stays sharp under the runners at any size. */
const NOISE = /* glsl */ `
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x), f.y); }`
export const roadMat = (a: Air, fx: Fx, start: number) => new T.ShaderMaterial({
  uniforms: { ...a, uStart: { value: start } }, defines: defs(fx),
  vertexShader: `${COMMON} attribute vec4 aM, aL; attribute vec2 aU; varying vec4 vM, vL; varying vec2 vU; varying vec3 vN, vP; varying float vD, vF; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vN = normal; vM = aM; vL = aL; vU = aU; vec4 q = viewMatrix*w; vD = -q.z; vF = smoothstep(uNear, uFar, vD); gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON}${NOISE} uniform sampler2D uGrain; uniform float uStart; varying vec4 vM, vL; varying vec2 vU; varying vec3 vN, vP; varying float vD, vF;
float ggx(float nh, float r){ float a = r*r, a2 = a*a, k = nh*nh*(a2-1.)+1.; return a2/(3.1416*k*k); }
void main(){
  vec3 n = normalize(vN), v = normalize(cameraPosition-vP); float s = vU.x, l = vU.y, road = smoothstep(.72,1.,vL.z), near = smoothstep(5200.,1500.,vD), warm = vL.x*vL.x*2./(1.+vL.x*vL.x*1.5);
  vec3 snow = vec3(.80,.86,.97); vec3 alb = snow; float gloss = 0., rough = .4;
  vec4 g = texture2D(uGrain, vP.xz/230.); vec2 g2 = texture2D(uGrain, vP.xz/61.).xy-.5; float broad = vn(vP.xz/520.);
  if (road > .001 && l < 9000.) {
    /* packed by hundreds of runners: long soft grooves along the way */
    float w1 = fwidth(l)/26.; float gr = vn(vec2(s/760., l/34.)), gr2 = vn(vec2(s/260.+9., l/13.)); float ruts = mix(.5, gr*.65+gr2*.35, clamp(1.2-w1*1.5,0.,1.));
    vec3 pack = mix(vec3(.60,.70,.90), vec3(.83,.89,.98), smoothstep(.25,.75,ruts)); alb = mix(alb, pack*vec3(.80,.85,.93), road*.95);
    float ice = vM.x*road, tile = vM.y*road, st = vM.z*road, wood = smoothstep(.72,.98,vM.w)*st; st -= wood;
    if (ice > .01) { float c1 = abs(vn(vP.xz/210.)-.5), c2 = abs(vn(vP.xz/77.+31.)-.5); vec3 k = mix(vec3(.16,.42,.66), vec3(.42,.72,.90), vn(vP.xz/330.)); k += vec3(.45,.5,.5)*(smoothstep(.018,.0,c1)+.5*smoothstep(.02,.0,c2)*near); alb = mix(alb, k, ice*.95); gloss = max(gloss, ice); rough = .16; }
    if (tile > .01) { vec2 q = vec2(s,l)/96., f = fract(q), w = fwidth(q)*1.2, id = floor(q); float ch = mod(id.x+id.y,2.); vec2 e = abs(f-.5); float star = smoothstep(.02,-.02, max(e.x+e.y-.34, max(e.x,e.y)-.25)); vec3 k = mix(vec3(.70,.63,.50), vec3(.15,.38,.38), ch); k = mix(k, ch > .5 ? vec3(.88,.78,.56) : vec3(.66,.24,.22), star*.9); float line = max(smoothstep(.5-.02-w.x,.5,e.x), smoothstep(.5-.02-w.y,.5,e.y)); k = mix(k, vec3(.52,.47,.42), line*.6*clamp(1.-max(w.x,w.y),0.,1.)); k = mix(k, vec3(.62,.60,.55), smoothstep(.45,1.1,max(w.x,w.y))); k = mix(k, snow, smoothstep(.62,.86,broad*.7+g.x*.4)*.35); alb = mix(alb, k, tile); gloss = max(gloss, tile*.6); rough = .28; }
    if (st > .01) { vec2 q = vec2(s/64., l/40.); q.y += .5*mod(floor(q.x),2.); vec2 f = fract(q), w = fwidth(q)*1.2; float d = max(abs(f.x-.5), abs(f.y-.5)), m = smoothstep(.5,.40-max(w.x,w.y)*.4,d), h = h21(floor(q)); vec3 k = mix(vec3(.30,.26,.28), mix(vec3(.50,.42,.38), vec3(.40,.36,.40), h), m); float cover = smoothstep(.38,.72,vn(vP.xz/170.)*.6+g.x*.5); k = mix(k, snow, cover*.86*clamp(1.4-near,.4,1.)); k = mix(k, mix(vec3(.48,.44,.46),snow,cover*.7), smoothstep(.4,1.,max(w.x,w.y))); alb = mix(alb, k, st*.96); }
    if (wood > .01) { float q = s/58., f = fract(q), w = fwidth(q); vec3 k = mix(vec3(.34,.20,.12), vec3(.52,.33,.20), h21(vec2(floor(q),3.)))*(.78+.44*vn(vec2(l/210.,q*4.))); k *= mix(1., smoothstep(0.,.07+w,f)*smoothstep(1.,.93-w,f)*.8+.2, clamp(1.-w*2.,0.,1.)); k = mix(k, snow, smoothstep(.52,.8,vn(vec2(l/120.,s/300.)))*.6); alb = mix(alb, k, wood); }
    /* kerbs: red and cream, a hand wide */
    float kerb = smoothstep(.78,.80,vL.z)*(1.-smoothstep(.985,1.,vL.z))*(1.-smoothstep(.72,.98,vM.w)*step(.5,vM.z)); vec3 kc = mix(vec3(.72,.09,.12), vec3(.95,.90,.82), step(.5,fract(s/220.))); alb = mix(alb, kc, kerb*.92);
    if (vL.w < .5 && abs(s-uStart) < 62. && road > .9) { vec2 q = floor(vec2(s-uStart, l)/41.); alb = mix(alb, mod(q.x+q.y,2.) > .5 ? vec3(.05,.06,.10) : vec3(.95), .94); }
  } else alb = mix(alb, vec3(.70,.78,.95), broad*.35);
  float soft = 1.-road*.55; n = normalize(n + vec3(g2.x,0.,g2.y)*(.55*soft)*near + vec3(g.x-.5,0.,g.y-.5)*.5*soft);
  float nm = max(0.,dot(n,MOONV)), up = .55+.45*n.y, fr = pow(1.-max(0.,dot(n,v)),4.);
  vec3 c = alb*(SKY*up*1.02 + MOO*nm*1.42*vL.y + WARM*warm*uOn*1.15);
  c += (SKY*.5+MOO*.25*vL.y)*fr*.55*(1.-gloss);
  if (gloss > .01) { vec3 r = reflect(-v,n); float sk = clamp(r.y*1.7,0.,1.); c = mix(c, mix(uFog*1.05, SKY*1.5+MOO*.25, sk), gloss*(.12+.62*pow(1.-max(0.,dot(n,v)),3.))); c += MOO*ggx(max(0.,dot(n,normalize(v+MOONV))),rough)*.10*vL.y*gloss + WARM*warm*uOn*.35*gloss; }
  /* a glint here and there, where the snow is fresh */
  float gl = step(.9965, h21(floor(vP.xz/5.)+floor(dot(v,vec3(31.,17.,23.))*1.3))); c += gl*soft*(MOO*1.2*vL.y+WARM*warm)*smoothstep(1500.,300.,vD);
  gl_FragColor = vec4(haze(lit(c), vF), 1.); ${OUT} }`
})
/** The inside of a roof: brick, or ice that lets some light through. */
export const vaultMat = (a: Air, ice: boolean) => new T.ShaderMaterial({
  uniforms: { ...a }, defines: { FX_ACES: '' }, side: T.DoubleSide,
  vertexShader: `${COMMON} attribute vec4 aL; attribute vec2 aU; varying vec4 vL; varying vec2 vU; varying vec3 vN, vP; varying float vF; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vN = normal; vL = aL; vU = aU; vec4 q = viewMatrix*w; vF = smoothstep(uNear, uFar, -q.z); gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON}${NOISE} varying vec4 vL; varying vec2 vU; varying vec3 vN, vP; varying float vF; void main(){ float warm = vL.x*vL.x*2./(1.+vL.x*vL.x*1.5); vec3 v = normalize(cameraPosition-vP), n = normalize(vN); if (dot(n,v) < 0.) n = -n; vec3 c;
${ice ? `float a = vn(vU/vec2(150.,110.)), b = vn(vU/vec2(47.,40.)), k = abs(a-.5); vec3 alb = mix(vec3(.12,.34,.60), vec3(.50,.82,.98), a*.6+b*.4) + vec3(.4,.5,.5)*smoothstep(.03,.0,k); c = alb*(SKY*1.1 + vec3(.16,.42,.60)*(.6+.7*b) + WARM*warm*uOn*1.1); c += vec3(.35,.75,1.)*pow(1.-max(0.,dot(n,v)),3.)*.5;` : `vec2 q = vec2(vU.x/44., vU.y/20.); q.x += .5*mod(floor(q.y),2.); vec2 f = fract(q), w = fwidth(q)*1.3; float m = min(smoothstep(0.,.08+w.x,f.x)*smoothstep(1.,.92-w.x,f.x), smoothstep(0.,.16+w.y,f.y)); vec3 alb = vec3(.58,.38,.25)*mix(1.,(.8+.4*h21(floor(q)))*mix(.62,1.,m), clamp(1.-max(w.x,w.y),0.,1.)); alb = mix(alb, vec3(.30,.18,.14), smoothstep(40.,0.,abs(mod(vU.x,470.)-235.)-190.)*.0); c = alb*(SKY*.6 + WARM*warm*uOn*.95);`}
gl_FragColor = vec4(haze(lit(c), vF), 1.); ${OUT} }`
})
export const waterMat = (a: Air) => new T.ShaderMaterial({
  uniforms: { ...a }, defines: { FX_ACES: '' }, vertexShader: `${COMMON} varying vec3 vP; varying float vF; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vec4 q = viewMatrix*w; vF = smoothstep(uNear, uFar, -q.z); gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON}${NOISE} uniform vec3 uTop, uRim; varying vec3 vP; varying float vF; void main(){ vec3 v = normalize(cameraPosition-vP); float d = distance(cameraPosition,vP), k = smoothstep(6000.,500.,d); vec2 p = vP.xz; float e = 24., t = uTime*14.; float a = vn(p/vec2(170.,62.)+vec2(uTime*.11,uTime*.05)), b = vn((p+vec2(e,0.))/vec2(170.,62.)+vec2(uTime*.11,uTime*.05)), c1 = vn((p+vec2(0.,e))/vec2(170.,62.)+vec2(uTime*.11,uTime*.05)); vec3 n = normalize(vec3((a-b)*.8,1.,(a-c1)*.9)); vec3 r = reflect(-v,n); vec3 sky = mix(uFog*1.05+uRim*.22*exp(-max(0.,r.y)*6.), uTop*1.5+SKY*.25, smoothstep(.0,.55,max(0.,r.y))); float fr = .10+.90*pow(1.-max(0.,dot(n,v)),4.); vec3 c = mix(vec3(.012,.035,.085)+SKY*.10, sky, fr); c += MOO*pow(max(0.,dot(r,MOONV)),90.)*1.6*k; float fl = vn(p/310.+3.); c = mix(c, vec3(.62,.72,.92)*(SKY*1.4+MOO*.6), smoothstep(.70,.74,fl)*.85); /* lamps of the town, broken by the ripples */ c += WARM*uOn*.34*smoothstep(.55,.95,vn(vec2(p.x/90., p.y/900.)))*smoothstep(.45,.8,a)*fr*2.; gl_FragColor = vec4(haze(c, vF), 1.); ${OUT} }`
})
/** Chevrons that run forwards: a pad to drive over. */
export const padMat = (a: Air) => new T.ShaderMaterial({ uniforms: { uTime: a.uTime }, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -400, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uTime; varying vec2 u; void main(){ float x = abs(u.x-.5)*2., y = u.y*3.2+x*.55-uTime*2.6, f = fract(y), w = fwidth(y); float a = smoothstep(.0,w+.03,f)*smoothstep(.52+w,.48,f); float e = smoothstep(1.,.93,x)*smoothstep(0.,.04,u.y)*smoothstep(1.,.96,u.y); vec3 c = mix(vec3(.10,.32,.70), vec3(1.,.82,.25), a); gl_FragColor = vec4(c*(1.+a*.5), e*(.72+.28*a)); }' })
export const rampMat = (a: Air) => new T.ShaderMaterial({ uniforms: { ...a }, defines: { FX_ACES: '' }, side: T.DoubleSide, vertexShader: `${COMMON} varying vec2 u; varying vec3 vN; varying float vF; void main(){ u = uv; vN = normal; vec4 q = modelViewMatrix*vec4(position,1.); vF = smoothstep(uNear, uFar, -q.z); gl_Position = projectionMatrix*q; }`, fragmentShader: `${COMMON} varying vec2 u; varying vec3 vN; varying float vF; void main(){ vec3 n = normalize(vN); float x = abs(u.x-.5)*2., y = u.y*3.+x*.8, f = fract(y), w = fwidth(y); vec3 c = u.y < 0. ? vec3(.42,.26,.16) : mix(vec3(.86,.90,.97), vec3(.82,.12,.16), smoothstep(.0,w,f)*smoothstep(.5+w,.5,f)*step(x,.86)); if (u.y >= 0.) c = mix(c, vec3(.96,.72,.22), step(.9,x)); c *= SKY*1.3*(.6+.4*n.y)+MOO*1.6*max(0.,dot(n,MOONV))+WARM*uOn*.3; gl_FragColor = vec4(haze(c, vF),1.); ${OUT} }` })
