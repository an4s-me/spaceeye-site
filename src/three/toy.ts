import * as T from 'three'

/**
 * How the snowman takes the light. One sun-warm key from the upper left, the blue of the sky, the bounce of the snow he stands on
 * and a cold rim behind him: written once here for the graphics card, and once in soft.ts for devices without one.
 */
export type Kind = 'snow' | 'wool' | 'hard' | 'metal'
export const KEY: [number, number, number] = [-0.3528, 0.6615, 0.6615]
type C3 = [number, number, number]
export type Light = { key: C3; sky: C3; ground: C3; rim: C3 }
const DAY: Light = { key: [0.86, 0.79, 0.7], sky: [0.4, 0.48, 0.6], ground: [0.36, 0.385, 0.49], rim: [0.55, 0.68, 0.85] }
/** The light of each backdrop, so he belongs to the place he is standing in. */
export const LIGHTS: Record<string, Light> = {
  day: DAY, shan: { key: [0.88, 0.78, 0.66], sky: [0.4, 0.47, 0.58], ground: [0.37, 0.38, 0.47], rim: [0.62, 0.66, 0.74] },
  river: { key: [0.92, 0.74, 0.58], sky: [0.42, 0.42, 0.52], ground: [0.4, 0.37, 0.45], rim: [0.95, 0.66, 0.42] },
  palms: { key: [0.9, 0.77, 0.64], sky: [0.41, 0.46, 0.57], ground: [0.38, 0.38, 0.47], rim: [0.72, 0.66, 0.66] },
  forest: DAY, card: { key: [0.88, 0.8, 0.7], sky: [0.42, 0.47, 0.56], ground: [0.38, 0.385, 0.46], rim: [0.6, 0.66, 0.76] },
  night: { key: [0.62, 0.66, 0.78], sky: [0.3, 0.38, 0.56], ground: [0.29, 0.34, 0.5], rim: [0.98, 0.74, 0.42] },
  eve: { key: [0.78, 0.7, 0.74], sky: [0.36, 0.38, 0.6], ground: [0.4, 0.35, 0.52], rim: [1.05, 0.66, 0.5] },
  room: { key: [0.95, 0.76, 0.56], sky: [0.4, 0.38, 0.42], ground: [0.38, 0.33, 0.34], rim: [0.98, 0.72, 0.44] }
}
const v3 = (c: C3) => ({ value: new T.Vector3(...c) })
const U = { uKey: v3(DAY.key), uSky: v3(DAY.sky), uGround: v3(DAY.ground), uRim: v3(DAY.rim) }
export let light = DAY
export const lightBy = (bg = 'day') => { light = LIGHTS[bg] ?? DAY; U.uKey.value.set(...light.key); U.uSky.value.set(...light.sky); U.uGround.value.set(...light.ground); U.uRim.value.set(...light.rim) }

const g3 = (c: C3) => `vec3(${c.map(v => v.toFixed(4)).join()})`
const VERT = `attribute float occ; varying vec3 vN, vQ; varying float vOcc;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <shadowmap_pars_vertex>
void main(){
#include <uv_vertex>
#include <color_vertex>
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
vN = transformedNormal; vQ = position; vOcc = occ; vP = mvPosition.xyz; }`.replace('varying vec3 vN, vQ;', 'varying vec3 vN, vQ, vP;')
const FRAG = `uniform vec3 diffuse, emissive, uKey, uSky, uGround, uRim; uniform float roughness, opacity; varying vec3 vN, vQ, vP; varying float vOcc;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <color_pars_fragment>
#ifdef USE_BUMPMAP
uniform sampler2D bumpMap; uniform float bumpScale;
#endif
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
float grain(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
void main(){
vec4 A = vec4(diffuse, opacity);
#ifdef USE_MAP
A *= texture2D(map, vMapUv);
#endif
#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
A.rgb *= vColor.rgb;
#endif
if (A.a < .01) discard;
vec3 N = normalize(vN); float face = gl_FrontFacing ? 1. : -1.; N *= face; float hollow = 0.;
#ifdef USE_BUMPMAP
{ // height is in his own units, so cloth looks the same however close the camera is
vec2 q = vBumpMapUv, qx = dFdx(q), qy = dFdy(q); float h = texture2D(bumpMap, q).x, hx = (texture2D(bumpMap, q+qx).x-h)*bumpScale, hy = (texture2D(bumpMap, q+qy).x-h)*bumpScale;
vec3 px = dFdx(vP), py = dFdy(vP), a = cross(py, N), b = cross(N, px); float det = dot(px, a); vec3 g = sign(det)*(hx*a+hy*b); N = normalize(abs(det)*N-g); hollow = clamp(.5-h, -.5, .5); }
#endif
float sh = 1.;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow L = directionalLightShadows[0]; sh = getShadow(directionalShadowMap[0], L.shadowMapSize, 1., L.shadowBias, L.shadowRadius, vDirectionalShadowCoord[0]);
#endif
float open = 1.-clamp(vOcc, 0., 1.), up = N.y*.5+.5, edge = 1.-clamp(N.z, 0., 1.), nl = dot(N, ${g3(KEY)});
vec3 alb = A.rgb, R = 2.*N.z*N-vec3(0.,0.,1.); float box = smoothstep(.80,.93, dot(R, vec3(-.40,.74,.54))), behind = smoothstep(-.35,.9, dot(N, vec3(.80,.42,-.42)));
#if defined(KIND_SNOW)
float d = smoothstep(-.55, 1., nl)*mix(1., sh, .8); vec3 room = mix(vec3(.50,.56,.86), vec3(1.), open);
vec3 c = alb*(mix(uGround*1.12, uSky, up)*room + uKey*d*mix(1., open, .3));
c += uRim*pow(edge, 3.)*.42*behind*open + vec3(.10,.14,.22)*pow(edge, 1.6)*open;
{ vec3 q = vQ*.26, k = floor(q); float s = grain(k), tw = grain(k+7.+floor(N.xzy*5.)); c += step(.985, s)*smoothstep(.34, .10, length(q-k-.5))*smoothstep(.35,1.,tw)*(.25+.75*d)*.7; }
#elif defined(KIND_METAL)
vec3 env = mix(vec3(.30,.24,.24), uSky*1.9, smoothstep(-.55,.8,R.y)) + uGround*1.1*smoothstep(.36,.0,abs(R.y+.40)) + uKey*(box*1.7+.42*max(0., dot(R, ${g3(KEY)}))+.30*max(0.,R.z));
vec3 c = alb*env*mix(.35, 1., open)*mix(.72, 1., sh) + alb*uKey*.28*max(0., nl)*sh; c += uRim*pow(edge, 3.)*.5*behind*open;
#elif defined(KIND_WOOL)
float d = smoothstep(-.30, 1., nl)*sh; alb *= 1.-hollow*.55; vec3 room = mix(vec3(.24,.23,.36), vec3(1.), open);
vec3 c = alb*(mix(uGround, uSky*1.08, up)*room + uKey*d*mix(1., open, .35)*1.04);
c += (alb*.75+.05)*(uSky*.85+uKey*.25)*pow(edge, 2.)*.95*open; c += uRim*(alb*.6+.12)*pow(edge, 3.)*.8*behind*open;
#else
float d = smoothstep(-.16, 1., nl)*sh, gl = 1.-roughness; vec3 room = mix(vec3(.26,.25,.38), vec3(1.), open);
vec3 c = alb*(mix(uGround, uSky*1.08, up)*room + uKey*d*mix(1., open, .3)*1.04);
{ vec3 hv = normalize(${g3(KEY)}+vec3(0.,0.,1.)); float s = exp2(2.+7.*gl); c += uKey*pow(max(0., dot(N, hv)), s)*(.10+.75*gl*gl)*sh*open; c += (uSky*.9+uKey*.5)*box*gl*gl*.75*open; c += uSky*pow(edge, 4.)*gl*.55*open; }
c += uRim*(alb*.4+.25)*pow(edge, 3.)*.7*behind*open;
#endif
c += emissive;
vec3 over = max(c-.70, 0.); c = min(c, .70)+.30*(1.-exp(-over/.30));
gl_FragColor = vec4(c, A.a);
#include <colorspace_fragment>
{ // his feet melt into the painted snow
float f = smoothstep(-13., 7., vP.y+1.5*sin(vP.x*.05));
#ifdef OPAQUE
gl_FragColor *= f;
#else
gl_FragColor.a *= f;
#endif
} }`
/** Keeps the material's own description (colour, weave, picture) and changes only how it is lit. */
export const toy = (m: T.MeshStandardMaterial, kind: Kind) => {
  m.userData.kind = kind; m.defines = { ...m.defines, ['KIND_' + kind.toUpperCase()]: '' }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = VERT; s.fragmentShader = FRAG }; m.customProgramCacheKey = () => 'toy' + kind
  return m
}
