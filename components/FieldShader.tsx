"use client";
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import { field } from "@/lib/field";

const vertex = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

// Spectral ramp sampled from the DeusX logo: cobalt, cyan, cream, yellow, amber, red, magenta, pink.
const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uPointer;
uniform vec2 uRange;
uniform float uEnergy;
varying vec2 vUv;

vec3 ramp(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c0 = vec3(0.008, 0.169, 0.773);
  vec3 c1 = vec3(0.267, 0.871, 0.863);
  vec3 c2 = vec3(0.933, 0.918, 0.773);
  vec3 c3 = vec3(0.984, 0.886, 0.329);
  vec3 c4 = vec3(0.976, 0.694, 0.122);
  vec3 c5 = vec3(0.949, 0.165, 0.106);
  vec3 c6 = vec3(0.902, 0.125, 0.569);
  vec3 c7 = vec3(0.914, 0.333, 0.765);
  float x = t * 7.0;
  if (x < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, x));
  if (x < 2.0) return mix(c1, c2, smoothstep(0.0, 1.0, x - 1.0));
  if (x < 3.0) return mix(c2, c3, smoothstep(0.0, 1.0, x - 2.0));
  if (x < 4.0) return mix(c3, c4, smoothstep(0.0, 1.0, x - 3.0));
  if (x < 5.0) return mix(c4, c5, smoothstep(0.0, 1.0, x - 4.0));
  if (x < 6.0) return mix(c5, c6, smoothstep(0.0, 1.0, x - 5.0));
  return mix(c6, c7, smoothstep(0.0, 1.0, x - 6.0));
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 3; i++){ s += a * noise(p); p *= 2.02; a *= 0.5; }
  return s;
}

void main(){
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * asp;
  float tm = uTime * 0.05;

  vec2 warp = vec2(fbm(p * 1.5 + tm), fbm(p * 1.5 + 9.0 - tm)) - 0.5;
  vec2 q = p + warp * 0.34 * uEnergy;

  // pointer: a soft pull on the ramp coordinate around the cursor
  vec2 pp = (uPointer - 0.5) * asp;
  float d = distance(p, pp);
  float pull = exp(-d * d * 9.0) * 0.07 * uEnergy;

  // sweep from top-left to bottom-right, like the logo
  vec2 dir = normalize(vec2(1.0, -0.78));
  float t = dot(q, dir) * 0.86 + 0.5;

  // the aperture: a soft orb right of centre that lifts the ramp
  vec2 orbC = vec2(0.17, 0.02) * asp / asp;
  float od = distance(q, orbC * vec2(asp.x * 0.9, 1.0));
  float orb = smoothstep(0.34, 0.1, od);
  t += orb * 0.1 + pull;

  t = mix(uRange.x, uRange.y, clamp(t, 0.0, 1.0));
  vec3 col = ramp(t);
  col = mix(col, vec3(0.98, 0.72, 0.9), orb * 0.16);

  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * (2.0 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

export default function FieldShader({ onReady }: { onReady?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ canvas, dpr: 0.55, alpha: false, antialias: false, webgl: 1 });
    } catch {
      return;
    }
    const gl = renderer.gl;
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uRes: { value: [1, 1] },
        uPointer: { value: [0.5, 0.5] },
        uRange: { value: [0, 1] },
        uEnergy: { value: 1 },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    // Adaptive quality: the field is atmosphere, never worth a dropped scroll frame.
    const LEVELS = [0.5, 0.36, 0.25];
    let level = 0;
    let sizeW = 0;
    let sizeH = 0;
    const resize = (e?: Event) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Phones fire resize each time the URL bar slides in or out; re-allocating the canvas for that causes a flash and a dropped frame.
      if (e && w === sizeW && Math.abs(h - sizeH) < 160) return;
      sizeW = w;
      sizeH = h;
      renderer.dpr = LEVELS[level];
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [gl.canvas.width, gl.canvas.height];
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: PointerEvent) => {
      field.px = e.clientX / window.innerWidth;
      field.py = 1 - e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = 0;
    let lastScroll = 0;
    let slow = 0;
    let cost = 0;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    let first = true;
    let sx = 0.5;
    let sy = 0.5;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden || field.live < 0.5) return;
      // 30fps at rest, 15fps while the page is moving: scrolling gets the main thread and the GPU.
      const scrolling = now - lastScroll < 140;
      if (now - last < (scrolling ? 66 : 33)) return;
      last = now;
      const t0 = performance.now();
      sx += (field.px - sx) * 0.08;
      sy += (field.py - sy) * 0.08;
      program.uniforms.uTime.value = now * 0.001;
      program.uniforms.uPointer.value = [sx, sy];
      program.uniforms.uRange.value = [field.r0, field.r1];
      program.uniforms.uEnergy.value = field.energy;
      try {
        renderer.render({ scene: mesh });
      } catch {
        cancelAnimationFrame(raf); // shader failed: keep the poster
        return;
      }
      // Measure how long the draw takes to submit; when it stays heavy, step the resolution down, then stop.
      cost = cost * 0.7 + (performance.now() - t0) * 0.3;
      slow = cost > 6 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 6) {
        slow = 0;
        if (level < LEVELS.length - 1) {
          level++;
          resize();
        }
      }
      if (first) {
        first = false;
        onReady?.();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onReady]);

  return <canvas ref={ref} className="field-canvas" aria-hidden="true" />;
}
