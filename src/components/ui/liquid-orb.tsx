import * as React from "react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi e testi ───────────────── */

export type LiquidOrbState = "idle" | "listening" | "thinking" | "speaking" | "disconnected"

export interface LiquidOrbLabels {
  /** Nome leggibile di ogni stato */
  states: Record<LiquidOrbState, string>
  /** Nome accessibile dell'orb, riceve il nome dello stato */
  label: (state: string) => string
}

export const liquidOrbLabelsIt: LiquidOrbLabels = {
  states: {
    idle: "In attesa",
    listening: "In ascolto",
    thinking: "Sta pensando",
    speaking: "Sta parlando",
    disconnected: "Disconnesso",
  },
  label: (state) => `Assistente vocale: ${state}`,
}

/** Colori CSS (anche `var(--token)` o oklch). Quelli assenti sono derivati da `base`. */
export interface LiquidOrbColors {
  /** Colore principale del fluido (default: token --brand) */
  base: string
  /** Fondo profondo, verso l'indaco */
  deep: string
  /** Correnti secondarie, magenta tenue */
  accent: string
  /** Punti di luce, quasi bianco */
  highlight: string
}

export interface LiquidOrbProps extends Omit<React.ComponentProps<"div">, "children" | "role"> {
  state?: LiquidOrbState
  /** Ampiezza 0–1 passata come prop */
  amplitude?: number
  /** Ampiezza 0–1 letta a ogni fotogramma, senza re-render (ha la precedenza) */
  getAmplitude?: () => number
  /** Nodo di analisi Web Audio: l'ampiezza è calcolata come RMS a ogni fotogramma */
  analyser?: AnalyserNode | null
  /** Se nessuna sorgente è fornita, simula un'ampiezza plausibile per lo stato (default true) */
  simulate?: boolean
  /** Diametro del riquadro in px (default 240). La sfera occupa circa il 72%, il resto è alone */
  size?: number
  colors?: Partial<LiquidOrbColors>
  /** Nasconde l'orb alle tecnologie assistive (quando lo stato è già annunciato altrove) */
  decorative?: boolean
  labels?: Partial<LiquidOrbLabels>
}

/* ───────────────── Colori ───────────────── */

type RGB = [number, number, number]

let probe: CanvasRenderingContext2D | null = null
/** Converte qualsiasi colore CSS (oklch incluso) in RGB 0–1 tramite un canvas 1×1. */
function parseColor(color: string, el: Element): RGB | null {
  let c = color.trim()
  const v = /^var\((--[^,)]+)(?:,([^)]*))?\)$/.exec(c)
  if (v) c = getComputedStyle(el).getPropertyValue(v[1]).trim() || (v[2] ?? "").trim()
  if (!c) return null
  if (!probe) {
    const cv = document.createElement("canvas")
    cv.width = cv.height = 1
    probe = cv.getContext("2d", { willReadFrequently: true })
  }
  if (!probe) return null
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = c
  probe.fillRect(0, 0, 1, 1)
  const d = probe.getImageData(0, 0, 1, 1).data
  return [d[0] / 255, d[1] / 255, d[2] / 255]
}

function rgbToHsl([r, g, b]: RGB): RGB {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function hslToRgb([h, s, l]: RGB): RGB {
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const mixRgb = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

interface Palette {
  base: RGB
  deep: RGB
  accent: RGB
  highlight: RGB
}

function resolvePalette(el: Element, colors?: Partial<LiquidOrbColors>): Palette {
  const brand =
    (colors?.base && parseColor(colors.base, el)) ||
    parseColor(getComputedStyle(document.documentElement).getPropertyValue("--brand"), el) ||
    ([0.48, 0.38, 1] as RGB)
  const [h, s, l] = rgbToHsl(brand)
  return {
    base: brand,
    deep: (colors?.deep && parseColor(colors.deep, el)) || hslToRgb([(h - 24 + 360) % 360, clamp01(s * 0.85), clamp01(l * 0.3)]),
    accent: (colors?.accent && parseColor(colors.accent, el)) || hslToRgb([(h + 44) % 360, clamp01(s * 0.62), clamp01(Math.max(0.6, l + 0.08))]),
    highlight: (colors?.highlight && parseColor(colors.highlight, el)) || mixRgb(brand, [1, 1, 1], 0.86),
  }
}

/* ───────────────── Parametri di stato (interpolati) ───────────────── */

interface Params {
  flow: number // velocità del fluido
  turb: number // turbolenza legata all'ampiezza
  swirl: number // vortice
  ripple: number // increspature dal basso
  pulse: number // pulsazione e deformazione del contorno
  orbit: number // luce orbitante
  sat: number // saturazione
  deform: number // ondulazione a riposo del contorno
  halo: number
  breath: number
  dim: number
}

const STATE_PARAMS: Record<LiquidOrbState, Params> = {
  idle: { flow: 0.32, turb: 0.15, swirl: 0, ripple: 0, pulse: 0, orbit: 0, sat: 1, deform: 0.012, halo: 0.55, breath: 1, dim: 1 },
  listening: { flow: 0.5, turb: 1, swirl: 0, ripple: 1, pulse: 0.15, orbit: 0, sat: 1, deform: 0.016, halo: 0.7, breath: 0.4, dim: 1.02 },
  thinking: { flow: 0.42, turb: 0.3, swirl: 1, ripple: 0, pulse: 0, orbit: 1, sat: 1, deform: 0.014, halo: 0.65, breath: 0.5, dim: 1 },
  speaking: { flow: 0.58, turb: 0.5, swirl: 0, ripple: 0, pulse: 1, orbit: 0, sat: 1, deform: 0.022, halo: 0.8, breath: 0, dim: 1.04 },
  disconnected: { flow: 0, turb: 0, swirl: 0, ripple: 0, pulse: 0, orbit: 0, sat: 0.06, deform: 0, halo: 0.12, breath: 0, dim: 0.82 },
}
const STATE_INDEX: Record<LiquidOrbState, number> = { idle: 0, listening: 1, thinking: 2, speaking: 3, disconnected: 4 }

function simulatedAmplitude(t: number, s: LiquidOrbState) {
  if (s === "listening") return 0.22 + 0.3 * Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 5.3 + 1)) + 0.08 * Math.sin(t * 11)
  if (s === "speaking") return 0.3 + 0.45 * Math.abs(Math.sin(t * 7.5) * Math.sin(t * 2.3 + 0.7))
  if (s === "thinking") return 0.1
  return 0.04
}

/* ───────────────── Shader ───────────────── */

const VERT = `attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;
uniform float u_clock;
uniform float u_amp;
uniform float u_state;
uniform float u_spin;
uniform vec3 u_deep;
uniform vec3 u_base;
uniform vec3 u_accent;
uniform vec3 u_light;
uniform float u_turb;
uniform float u_swirl;
uniform float u_ripple;
uniform float u_pulse;
uniform float u_orbit;
uniform float u_sat;
uniform float u_deform;
uniform float u_halo;
uniform float u_breath;
uniform float u_dim;

vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm3(vec3 p){float s=0.0;float a=0.5;for(int i=0;i<3;i++){s+=a*snoise(p);p=p*1.8+vec3(1.7,9.2,3.1);a*=0.28;}return s;}
float fbm4(vec3 p){float s=0.0;float a=0.5;for(int i=0;i<4;i++){s+=a*snoise(p);p=p*1.8+vec3(4.1,2.3,7.7);a*=0.26;}return s;}
mat2 rot(float a){float c=cos(a);float s=sin(a);return mat2(c,-s,s,c);}

void main(){
  float minRes=min(u_res.x,u_res.y);
  vec2 p=(gl_FragCoord.xy-0.5*u_res)/(0.5*minRes);
  float px=2.0/minRes;
  float r=length(p);
  vec2 dir=p/max(r,1e-4);

  // Contorno: respiro, pulsazione sul parlato e ondulazione organica
  float R=0.72*(1.0+sin(u_clock*1.3)*0.014*u_breath+u_pulse*u_amp*0.075+u_ripple*u_amp*0.02);
  float wob=snoise(vec3(dir*1.25,u_time*0.6))*0.65+snoise(vec3(dir*2.7+7.1,u_time*0.9+3.0))*0.35;
  float Rd=R*(1.0+wob*(u_deform+u_pulse*u_amp*0.06+u_ripple*u_amp*0.025));
  float d=r-Rd;
  float inside=1.0-smoothstep(-px,px,d);

  vec3 col=vec3(0.0);
  if(inside>0.0){
    vec2 q=p/Rd;
    float z=sqrt(max(1.0-dot(q,q),0.0));
    vec3 n=vec3(q,z);

    // Rifrazione: il fluido si comprime verso il bordo come dentro una lente
    vec2 uv=q*(1.0+0.55*(1.0-z));
    float rr=length(uv);
    uv=rot(u_spin+u_swirl*(1.5-rr)*2.4)*uv;
    float fb=uv.y+1.0;
    uv.y+=u_ripple*(0.035+0.14*u_amp)*sin(fb*9.0-u_clock*5.0)*exp(-fb*1.15);
    uv.x+=u_ripple*(0.025+0.09*u_amp)*sin(fb*7.0-u_clock*4.2+uv.x*3.0)*exp(-fb*1.3);

    // Fluido viscoso: fBm con doppio domain warping
    vec3 P=vec3(uv*0.68,u_time*0.11);
    float warp=1.05+u_turb*(0.25+1.3*u_amp);
    vec2 w1=vec2(fbm3(P),fbm3(P+vec3(5.2,1.3,2.8)));
    vec2 w2=vec2(fbm3(P+vec3(warp*w1,0.0)+vec3(1.7,9.2,u_time*0.07)),fbm3(P+vec3(warp*w1,0.0)+vec3(8.3,2.8,-u_time*0.05)));
    float f=clamp(fbm4(P+vec3(warp*w2,0.0))*0.95+0.5,0.0,1.0);

    vec3 c=mix(u_deep,u_base,smoothstep(0.12,0.72,f));
    c=mix(c,u_accent,smoothstep(0.3,0.95,length(w2))*0.5);
    c=mix(c,u_deep,smoothstep(0.05,0.55,-w1.x)*0.4);
    float fil=pow(1.0-abs(sin(f*4.2+w2.x*1.6)),9.0);
    c+=u_light*fil*0.11;
    c=mix(c,u_light,smoothstep(0.76,1.0,f)*0.32);

    // Volume: ombra verso il bordo, luce di rimbalzo in basso, fresnel
    c*=mix(0.72,1.06,z);
    c+=u_accent*pow(max(-n.y,0.0),2.0)*pow(1.0-z,1.4)*0.5;
    float fr=pow(1.0-z,3.0);
    c=mix(c,mix(u_base,u_light,0.6),fr*0.72);

    // Luce orbitante (pensiero)
    vec2 op=vec2(cos(u_clock*1.4),sin(u_clock*1.4))*0.6;
    c+=mix(u_light,u_accent,0.3)*exp(-dot(q-op,q-op)*8.0)*u_orbit*0.55;

    // Speculare morbido in alto a sinistra
    vec3 H=normalize(normalize(vec3(-0.5,0.62,0.62))+vec3(0.0,0.0,1.0));
    float nh=max(dot(n,H),0.0);
    float spec=pow(nh,70.0)*0.85+pow(nh,10.0)*0.14;
    vec2 hp=rot(0.65)*(q-vec2(-0.33,0.43));
    hp.y*=1.7;
    spec+=(1.0-smoothstep(0.0,0.34,length(hp)))*0.28;
    c+=u_light*spec;

    float lum=dot(c,vec3(0.299,0.587,0.114));
    col=mix(vec3(lum),c,u_sat)*u_dim;
  }

  // Alone esterno
  vec3 gc=mix(u_base,u_accent,0.25);
  gc=mix(vec3(dot(gc,vec3(0.299,0.587,0.114))),gc,u_sat);
  float ga=exp(-max(d,0.0)*8.0)*u_halo*(0.5+0.5*u_amp)*0.5*(1.0-smoothstep(0.78,1.0,r))*(1.0-inside);
  gl_FragColor=vec4(col*inside+gc*ga,inside+ga);
}
`

const UNIFORMS = [
  "u_res", "u_time", "u_clock", "u_amp", "u_state", "u_spin",
  "u_deep", "u_base", "u_accent", "u_light",
  "u_turb", "u_swirl", "u_ripple", "u_pulse", "u_orbit", "u_sat", "u_deform", "u_halo", "u_breath", "u_dim",
] as const
type UniformName = (typeof UNIFORMS)[number]

interface GLRenderer {
  gl: WebGLRenderingContext
  loc: Record<UniformName, WebGLUniformLocation | null>
}

function createRenderer(canvas: HTMLCanvasElement): GLRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" })
  if (!gl) return null
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (!gl.isContextLost()) console.warn("[liquid-orb]", gl.getShaderInfoLog(s))
      gl.deleteShader(s)
      return null
    }
    return s
  }
  const vs = compile(gl.VERTEX_SHADER, VERT)
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  // Un solo triangolo che copre tutto il canvas
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, "a_pos")
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  gl.clearColor(0, 0, 0, 0)
  const loc = {} as Record<UniformName, WebGLUniformLocation | null>
  for (const u of UNIFORMS) loc[u] = gl.getUniformLocation(prog, u)
  return { gl, loc }
}

/* ───────────────── Ripiego Canvas 2D ───────────────── */

const css = (c: RGB, a = 1) => `rgb(${Math.round(clamp01(c[0]) * 255)} ${Math.round(clamp01(c[1]) * 255)} ${Math.round(clamp01(c[2]) * 255)} / ${clamp01(a).toFixed(3)})`
const desat = (c: RGB, s: number, dim = 1): RGB => {
  const l = c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114
  return [(l + (c[0] - l) * s) * dim, (l + (c[1] - l) * s) * dim, (l + (c[2] - l) * s) * dim]
}

function draw2D(ctx: CanvasRenderingContext2D, w: number, pal: Palette, P: Params, amp: number, time: number, clock: number, spin: number) {
  const c = w / 2
  const R = c * 0.72 * (1 + Math.sin(clock * 1.3) * 0.014 * P.breath + P.pulse * amp * 0.075 + P.ripple * amp * 0.02)
  const base = desat(pal.base, P.sat, P.dim)
  const deep = desat(pal.deep, P.sat, P.dim)
  const accent = desat(pal.accent, P.sat, P.dim)
  const light = desat(pal.highlight, P.sat, P.dim)
  ctx.clearRect(0, 0, w, w)

  const halo = ctx.createRadialGradient(c, c, R * 0.9, c, c, c)
  halo.addColorStop(0, css(mixRgb(base, accent, 0.25), P.halo * (0.5 + 0.5 * amp) * 0.5))
  halo.addColorStop(1, css(base, 0))
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, w, w)

  const wob = P.deform + P.pulse * amp * 0.06
  ctx.beginPath()
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2
    const r = R * (1 + wob * (0.65 * Math.sin(a * 3 + time * 1.7) + 0.35 * Math.sin(a * 5 - time * 2.3 + 1.1)))
    if (i === 0) ctx.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r)
    else ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.save()
  ctx.clip()
  const body = ctx.createRadialGradient(c - R * 0.2, c - R * 0.25, R * 0.1, c, c, R * 1.05)
  body.addColorStop(0, css(mixRgb(base, light, 0.15)))
  body.addColorStop(0.55, css(base))
  body.addColorStop(1, css(deep))
  ctx.fillStyle = body
  ctx.fillRect(0, 0, w, w)

  // Correnti: macchie morbide che si muovono lentamente
  const blobs: [RGB, number, number, number, number][] = [
    [accent, 0.55, 0.9, 0.0, 0.5],
    [deep, 0.6, 0.7, 2.1, 0.55],
    [light, 0.45, 1.1, 4.2, 0.28],
  ]
  for (const [col, rad, sp, ph, a] of blobs) {
    const ang = spin + time * sp * 0.5 + ph
    const bx = c + Math.cos(ang) * R * 0.38 * (1 + 0.3 * Math.sin(time * 0.7 + ph))
    const by = c + Math.sin(ang * 1.3) * R * 0.38
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, R * rad * (1 + P.turb * amp * 0.4))
    g.addColorStop(0, css(col, a))
    g.addColorStop(1, css(col, 0))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
  }
  if (P.ripple > 0.01) {
    for (let k = 0; k < 3; k++) {
      const ph = (clock * 0.6 + k / 3) % 1
      ctx.beginPath()
      ctx.ellipse(c, c + R, R * (0.3 + ph * 0.9), R * (0.12 + ph * 0.4), 0, Math.PI, Math.PI * 2)
      ctx.strokeStyle = css(light, (1 - ph) * 0.3 * P.ripple * (0.4 + amp))
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }
  if (P.orbit > 0.01) {
    const ox = c + Math.cos(clock * 1.4) * R * 0.6
    const oy = c - Math.sin(clock * 1.4) * R * 0.6
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 0.5)
    g.addColorStop(0, css(light, 0.5 * P.orbit))
    g.addColorStop(1, css(light, 0))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, w)
  }
  const rim = ctx.createRadialGradient(c, c, R * 0.7, c, c, R * 1.02)
  rim.addColorStop(0, css(light, 0))
  rim.addColorStop(1, css(mixRgb(base, light, 0.6), 0.75))
  ctx.fillStyle = rim
  ctx.fillRect(0, 0, w, w)
  const sx = c - R * 0.33
  const sy = c - R * 0.43
  ctx.translate(sx, sy)
  ctx.rotate(-0.65)
  ctx.scale(1, 0.6)
  const spec = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.36)
  spec.addColorStop(0, css(light, 0.55))
  spec.addColorStop(1, css(light, 0))
  ctx.fillStyle = spec
  ctx.fillRect(-R, -R, R * 2, R * 2)
  ctx.restore()
}

/* ───────────────── Componente ───────────────── */

export function LiquidOrb({
  state = "idle",
  amplitude,
  getAmplitude,
  analyser,
  simulate = true,
  size = 240,
  colors,
  decorative = false,
  labels,
  className,
  style,
  ...props
}: LiquidOrbProps) {
  const l = { ...liquidOrbLabelsIt, ...labels, states: { ...liquidOrbLabelsIt.states, ...labels?.states } }
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const glRef = React.useRef<HTMLCanvasElement>(null)
  const fbRef = React.useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = React.useState(false)
  const live = React.useRef({ state, amplitude, getAmplitude, analyser, simulate })
  live.current = { state, amplitude, getAmplitude, analyser, simulate }
  const colorsKey = colors ? JSON.stringify(colors) : ""
  const colorsRef = React.useRef(colors)
  colorsRef.current = colors

  React.useEffect(() => {
    const wrap = wrapRef.current
    const glCanvas = glRef.current
    const fbCanvas = fbRef.current
    if (!wrap || !glCanvas || !fbCanvas) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let renderer: GLRenderer | null = createRenderer(glCanvas)
    let ctx2d: CanvasRenderingContext2D | null = null
    const useFallback = (on: boolean) => {
      setFallback(on)
      if (on && !ctx2d) ctx2d = fbCanvas.getContext("2d")
    }
    useFallback(!renderer)

    let pal = resolvePalette(wrap, colorsRef.current)
    const P: Params = { ...STATE_PARAMS[live.current.state] }
    let amp = 0
    let time = Math.random() * 50 // fase iniziale diversa per ogni orb
    let spin = 0
    let clock = 0
    let last = performance.now()
    let raf = 0
    let visible = true
    let cssW = 0
    let dpr = 1
    let buf: Float32Array<ArrayBuffer> | null = null

    const resize = () => {
      cssW = wrap.clientWidth
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const px = Math.max(1, Math.round(cssW * dpr))
      for (const cv of [glCanvas, fbCanvas]) {
        if (cv.width !== px) {
          cv.width = px
          cv.height = px
        }
      }
      if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (renderer) renderer.gl.viewport(0, 0, px, px)
    }
    resize()

    const readAmplitude = (t: number) => {
      const s = live.current
      if (s.getAmplitude) return s.getAmplitude()
      if (s.analyser) {
        const an = s.analyser
        if (!buf || buf.length !== an.fftSize) buf = new Float32Array(an.fftSize)
        an.getFloatTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
        const rms = Math.sqrt(sum / buf.length)
        return Math.pow(Math.min(1, rms * 4), 0.75)
      }
      if (s.amplitude != null) return s.amplitude
      return s.simulate ? simulatedAmplitude(t, s.state) : 0
    }

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const still = reduce.matches
      const st = live.current.state
      const target = st === "disconnected" ? 0 : clamp01(readAmplitude(clock) || 0)
      amp += (target - amp) * (1 - Math.exp(-dt * (target > amp ? 22 : 7)))

      const goal = STATE_PARAMS[st]
      const k = 1 - Math.exp(-dt * 2.6)
      for (const key in goal) {
        const p = key as keyof Params
        P[p] += (goal[p] - P[p]) * k
      }
      const motion = still ? 0.12 : 1
      clock += dt * (still ? 0.25 : 1)
      time += dt * (P.flow + P.turb * amp * 0.5) * motion
      spin += dt * P.swirl * 0.55 * motion
      const effAmp = still ? amp * 0.4 : amp
      const Pe: Params = still ? { ...P, deform: 0, ripple: P.ripple * 0.3, breath: 0 } : P

      if (renderer && !renderer.gl.isContextLost()) {
        const { gl, loc } = renderer
        gl.uniform2f(loc.u_res, glCanvas.width, glCanvas.height)
        gl.uniform1f(loc.u_time, time)
        gl.uniform1f(loc.u_clock, clock)
        gl.uniform1f(loc.u_amp, effAmp)
        gl.uniform1f(loc.u_state, STATE_INDEX[st])
        gl.uniform1f(loc.u_spin, spin)
        gl.uniform3fv(loc.u_deep, pal.deep)
        gl.uniform3fv(loc.u_base, pal.base)
        gl.uniform3fv(loc.u_accent, pal.accent)
        gl.uniform3fv(loc.u_light, pal.highlight)
        gl.uniform1f(loc.u_turb, Pe.turb)
        gl.uniform1f(loc.u_swirl, Pe.swirl)
        gl.uniform1f(loc.u_ripple, Pe.ripple)
        gl.uniform1f(loc.u_pulse, Pe.pulse)
        gl.uniform1f(loc.u_orbit, Pe.orbit)
        gl.uniform1f(loc.u_sat, Pe.sat)
        gl.uniform1f(loc.u_deform, Pe.deform)
        gl.uniform1f(loc.u_halo, Pe.halo)
        gl.uniform1f(loc.u_breath, Pe.breath)
        gl.uniform1f(loc.u_dim, Pe.dim)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      } else if (ctx2d) {
        draw2D(ctx2d, cssW, pal, Pe, effAmp, time, clock, spin)
      }
      schedule()
    }

    const schedule = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }
    schedule()

    const ro = new ResizeObserver(() => {
      resize()
      if (!raf) frame(performance.now())
    })
    ro.observe(wrap)
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      if (visible) schedule()
      else stop()
    })
    io.observe(wrap)
    const onVis = () => (document.hidden ? stop() : schedule())
    document.addEventListener("visibilitychange", onVis)
    const mo = new MutationObserver(() => (pal = resolvePalette(wrap, colorsRef.current)))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    const onPalette = () => (pal = resolvePalette(wrap, colorsRef.current))
    wrap.addEventListener("liquid-orb:palette", onPalette)

    const onLost = (e: Event) => {
      e.preventDefault()
      renderer = null
      useFallback(true)
      resize()
    }
    const onRestored = () => {
      renderer = createRenderer(glCanvas)
      useFallback(!renderer)
      resize()
    }
    glCanvas.addEventListener("webglcontextlost", onLost)
    glCanvas.addEventListener("webglcontextrestored", onRestored)

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      wrap.removeEventListener("liquid-orb:palette", onPalette)
      glCanvas.removeEventListener("webglcontextlost", onLost)
      glCanvas.removeEventListener("webglcontextrestored", onRestored)
    }
  }, [])

  // Colori cambiati via prop: ricalcola la tavolozza senza ricreare il contesto
  React.useEffect(() => {
    wrapRef.current?.dispatchEvent(new Event("liquid-orb:palette"))
  }, [colorsKey])

  const stateText = l.states[state]

  return (
    <div
      ref={wrapRef}
      data-slot="liquid-orb"
      data-state={state}
      data-renderer={fallback ? "canvas2d" : "webgl"}
      className={cn("relative aspect-square shrink-0 select-none", className)}
      style={{ width: size, maxWidth: "100%", ...style }}
      {...(decorative ? { "aria-hidden": true } : {})}
      {...props}
    >
      <div role={decorative ? undefined : "img"} aria-label={decorative ? undefined : l.label(stateText)} className="absolute inset-0">
        <canvas ref={glRef} aria-hidden="true" className={cn("absolute inset-0 size-full", fallback && "invisible")} />
        <canvas ref={fbRef} aria-hidden="true" className={cn("absolute inset-0 size-full", !fallback && "invisible")} />
      </div>
      {!decorative && (
        <span aria-live="polite" className="sr-only">
          {stateText}
        </span>
      )}
    </div>
  )
}
