"use client";

import { useEffect, useRef, useState } from "react";
import { Symbol } from "./Logo";

const VERT = `attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }`;

// Raymarched liquid-chrome rendition of the SQLsage symbol, lit by a studio environment.
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

const float FOCAL = 1.55;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
float sdHalfArc(vec2 p, vec2 c, float r, float side) {
  vec2 q = p - c;
  if (q.x * side >= 0.0) return abs(length(q) - r);
  return min(length(q - vec2(0.0, r)), length(q + vec2(0.0, r)));
}
float sPath(vec2 p) {
  float d = sdSeg(p, vec2(0.8, 1.0), vec2(-0.4, 1.0));
  d = min(d, sdHalfArc(p, vec2(-0.4, 0.5), 0.5, -1.0));
  d = min(d, sdSeg(p, vec2(-0.4, 0.0), vec2(0.4, 0.0)));
  d = min(d, sdHalfArc(p, vec2(0.4, -0.5), 0.5, 1.0));
  d = min(d, sdSeg(p, vec2(0.4, -1.0), vec2(-0.8, -1.0)));
  return d;
}

float map(vec3 p) {
  float t = u_time;
  p.xz *= rot(0.42 * sin(t * 0.22) + u_mouse.x * 0.45);
  p.yz *= rot(-0.10 + u_mouse.y * 0.25);
  float wob = 0.016 * sin(p.x * 5.0 + t * 1.1) * sin(p.y * 4.0 - t * 0.8);
  float tube = length(vec2(sPath(p.xy), p.z)) - (0.165 + wob);
  float n1 = length(p - vec3(0.8, 1.0, 0.0)) - 0.25;
  float n2 = length(p - vec3(-0.8, -1.0, 0.0)) - 0.25;
  float d = smin(tube, min(n1, n2), 0.12);
  vec3 dp = vec3(1.3 * sin(t * 0.31), 0.6 * sin(t * 0.19 + 1.0), 0.4 * cos(t * 0.27));
  d = smin(d, length(p - dp) - 0.12, 0.3);
  return d;
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.0015;
  return normalize(k.xyy * map(p + k.xyy * h) + k.yyx * map(p + k.yyx * h) + k.yxy * map(p + k.yxy * h) + k.xxx * map(p + k.xxx * h));
}

vec3 env(vec3 r) {
  float y = r.y;
  float az = atan(r.x, r.z);
  // studio base: dark floor, mid-grey cyclorama
  vec3 c = mix(vec3(0.05, 0.052, 0.056), vec3(0.34, 0.345, 0.35), smoothstep(-0.5, 0.8, y));
  // large frontal softbox behind the camera
  c += vec3(0.62) * smoothstep(1.1, 0.25, abs(az)) * smoothstep(-0.15, 0.25, y) * smoothstep(0.95, 0.55, y);
  // overhead box
  c += vec3(1.0) * smoothstep(0.6, 0.78, y);
  // hard strip lights, left and right
  c += vec3(1.25) * smoothstep(0.12, 0.03, abs(az - 1.05)) * smoothstep(-0.6, -0.3, y) * smoothstep(0.85, 0.55, y);
  c += vec3(0.95, 0.97, 1.0) * smoothstep(0.09, 0.02, abs(az + 1.3)) * smoothstep(-0.5, -0.2, y) * smoothstep(0.8, 0.5, y);
  // floor bounce
  c += vec3(0.10) * smoothstep(-0.25, -0.9, y);
  // thin dark horizon for definition
  c *= 1.0 - 0.7 * exp(-pow((y + 0.05) * 14.0, 2.0));
  // back rim
  c += vec3(0.5) * smoothstep(2.3, 3.0, abs(az)) * smoothstep(-0.2, 0.5, y);
  return c;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.0, 5.0);
  vec3 rd = normalize(vec3(uv, -FOCAL));
  float px = 1.0 / (u_res.y * FOCAL);

  float t = 0.0;
  float best = 1e9;
  float tBest = 0.0;
  bool hit = false;
  for (int i = 0; i < 110; i++) {
    float d = map(ro + rd * t);
    float ratio = d / (t * px);
    if (ratio < best) { best = ratio; tBest = t; }
    if (d < 0.0008) { hit = true; tBest = t; break; }
    t += d * 0.9;
    if (t > 9.0) break;
  }
  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, 1.6, best);
  if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec3 p = ro + rd * tBest;
  vec3 n = calcNormal(p);
  vec3 r = reflect(rd, n);
  float fres = pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
  vec3 col = env(r) * mix(vec3(0.80, 0.81, 0.82), vec3(1.0), fres);
  float ao = clamp(map(p + n * 0.14) / 0.14, 0.0, 1.0);
  col *= 0.6 + 0.4 * ao;
  col = col / (1.0 + col * 0.12);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

export default function Sculpture({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true, alpha: true });
    if (!gl) return setFallback(true);

    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = make(gl.VERTEX_SHADER, VERT);
    const fs = make(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return setFallback(true);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    let visible = true;
    const t0 = performance.now() - 4000;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const draw = (now: number) => {
      m.x += (m.tx - m.x) * 0.05;
      m.y += (m.ty - m.y) * 0.05;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.uniform2f(uMouse, m.x, m.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      if (visible) draw(now);
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      m.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      m.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
    ro.observe(canvas);
    resize();
    if (reduced) draw(performance.now());
    else {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div className={`sculpture ${className ?? ""}`}>
      {fallback ? <Symbol size={260} className="sculpture-fallback" /> : <canvas ref={ref} aria-hidden="true" />}
    </div>
  );
}
