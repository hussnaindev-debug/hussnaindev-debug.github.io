"use client";

import { useEffect, useRef } from "react";

const COUNT = 900;
const FOV = Math.tan(Math.PI / 6); // 60 degrees, halved
const CAMERA_Z = 9;

const VERT = `
attribute vec3 p;
uniform vec4 rot;    // cos y, sin y, cos x, sin x
uniform vec2 shift;
uniform vec3 view;   // aspect, half height in px, point size
void main() {
  vec3 a = vec3(p.x * rot.x + p.z * rot.y, p.y, p.z * rot.x - p.x * rot.y);
  vec3 b = vec3(a.x, a.y * rot.z - a.z * rot.w, a.y * rot.w + a.z * rot.z);
  float z = ${CAMERA_Z.toFixed(1)} - b.z;
  gl_Position = vec4((b.xy + shift) / (${FOV.toFixed(6)} * vec2(view.x, 1.0)), 0.0, z);
  gl_PointSize = view.z * view.y / z;
}`;
const FRAG = `
precision mediump float;
uniform vec3 color;
void main() { gl_FragColor = vec4(color * 0.75, 0.75); }`;

/**
 * Drifting particle field behind the hero: additive points, slow rotation and
 * a little parallax to the cursor. Plain WebGL on purpose: three.js was a
 * 260 KB download for this one effect. Capped DPR, no drawing while `active`
 * is false (hero off screen). Loaded on demand by ParticleField.
 */
export default function ParticleCanvas({ color = "#9061E3", active }: { color?: string; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const run = useRef<(on: boolean) => void>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!canvas || !gl) return; // no WebGL: the hero simply has no particles

    const program = gl.createProgram()!;
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, code);
      gl.compileShader(sh);
      gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const points = new Float32Array(COUNT * 3);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = (Math.random() - 0.5) * 18;
      points[i + 1] = (Math.random() - 0.5) * 11;
      points[i + 2] = (Math.random() - 0.5) * 8;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    const u = (n: string) => gl.getUniformLocation(program, n);
    const uRot = u("rot"), uShift = u("shift"), uView = u("view");
    const rgb = parseInt(color.slice(1), 16);
    gl.uniform3f(u("color"), (rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255);

    const resize = () => {
      const dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio));
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(uView, w / h, h / 2, 0.04 * dpr);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const mouse = { x: 0, y: 0 };
    const onMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let raf = 0, last = 0, rx = 0, ry = 0, x = 0, y = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      ry += dt * 0.02;
      rx += dt * 0.008;
      x += (mouse.x * 0.4 - x) * 0.03;
      y += (-mouse.y * 0.25 - y) * 0.03;
      gl.uniform4f(uRot, Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx));
      gl.uniform2f(uShift, x, y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, COUNT);
      raf = requestAnimationFrame(frame);
    };
    run.current = (on) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (on) raf = requestAnimationFrame(frame);
    };
    return () => {
      cancelAnimationFrame(raf);
      run.current = null;
      ro.disconnect();
      window.removeEventListener("mousemove", onMove);
    };
  }, [color]);

  useEffect(() => { run.current?.(active); }, [active, color]);

  return <canvas ref={ref} style={{ display: "block", width: "100%", height: "100%" }} />;
}
