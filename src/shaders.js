import * as THREE from 'three'

/* ---------- shared GLSL noise ---------- */
const NOISE = /* glsl */ `
float hash21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  float a = hash21(i), b = hash21(i+vec2(1.0,0.0)), c = hash21(i+vec2(0.0,1.0)), d = hash21(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for(int i=0;i<4;i++){ v += a*vnoise(p); p *= 2.15; a *= 0.5; }
  return v;
}
`

/* ---------- Jupiter: procedural cloud bands + red spot + limb darkening ---------- */
export const jupiterVert = /* glsl */ `
varying vec2 vUv; varying vec3 vNormal;
void main(){
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
export const jupiterFrag = /* glsl */ `
uniform float uTime;
varying vec2 vUv; varying vec3 vNormal;
${NOISE}
void main(){
  float lat = vUv.y;
  float n  = fbm(vec2(vUv.x*4.0 + uTime*0.015, lat*10.0));
  float n2 = fbm(vec2(vUv.x*7.0 - uTime*0.01,  lat*22.0 + 4.0));
  float band  = sin(lat*30.0 + n*4.5)*0.5 + 0.5;
  float band2 = sin(lat*13.0 - n*2.0 + 1.7)*0.5 + 0.5;

  vec3 c1 = vec3(0.76, 0.58, 0.42);
  vec3 c2 = vec3(0.93, 0.86, 0.72);
  vec3 c3 = vec3(0.55, 0.36, 0.25);
  vec3 col = mix(c1, c2, band);
  col = mix(col, c3, band2*0.45);
  col += (n2 - 0.5)*0.12;

  vec2 d = (vUv - vec2(0.68, 0.36)) * vec2(2.2, 5.0);
  float spot = 1.0 - smoothstep(0.12, 0.35, length(d));
  col = mix(col, vec3(0.72, 0.30, 0.18), spot*0.8);

  float li = max(dot(vNormal, normalize(vec3(0.55, 0.35, 0.75))), 0.0)*0.9 + 0.10;
  col *= li;
  float fres = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.0);
  col *= 1.0 - fres*0.7;

  gl_FragColor = vec4(col, 1.0);
}
`

/* ---------- atmosphere rim glow (render on a slightly larger BackSide sphere) ---------- */
export const atmoVert = /* glsl */ `
varying vec3 vNormal;
void main(){
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
export const atmoFrag = /* glsl */ `
uniform vec3 uColor;
varying vec3 vNormal;
void main(){
  float g = pow(max(0.72 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 0.0), 3.0);
  gl_FragColor = vec4(uColor * g * 1.8, g);
}
`

/* ---------- black hole accretion disk: swirling hot gas, orange -> violet ---------- */
export const diskVert = /* glsl */ `
varying vec3 vPos;
void main(){
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
export const diskFrag = /* glsl */ `
uniform float uTime; uniform float uInner; uniform float uOuter;
varying vec3 vPos;
${NOISE}
void main(){
  float r = length(vPos.xy);
  float a = atan(vPos.y, vPos.x);

  float streaks = fbm(vec2(a*2.5 + r*3.0 - uTime*1.1, r*6.0 - uTime*0.3));
  float streaks2 = fbm(vec2(a*6.0 - uTime*1.8, r*3.0));
  float ring = smoothstep(uInner, uInner+0.35, r) * (1.0 - smoothstep(uOuter-1.2, uOuter, r));
  float bright = ring * (0.30 + 0.75*streaks + 0.25*streaks2) * (uInner + 0.6) / max(r, 0.001);

  vec3 hot  = vec3(1.0, 0.62, 0.22);
  vec3 cool = vec3(0.55, 0.30, 0.95);
  vec3 col = mix(hot, cool, smoothstep(uInner, uOuter, r)*0.85);
  col += vec3(1.0, 0.9, 0.7) * smoothstep(uInner+0.5, uInner, r) * 0.9;

  gl_FragColor = vec4(col * bright * 2.2, bright);
}
`

/* ---------- soft radial glow sprite texture (galaxy core, halos) ---------- */
export function makeGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.25)') {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, mid)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}
