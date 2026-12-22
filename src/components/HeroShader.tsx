import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPtr;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
float ridge(float x, float seed) {
  return fbm(vec2(x, seed)) * 0.105;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  float aspect = uRes.x / uRes.y;
  float t = uTime;
  vec2 sway = uPtr * 0.018;

  float horizon = 0.565 + 0.016 * sin(uv.x * 4.6 + 0.7 + sway.x * 8.0);

  vec3 night = vec3(0.023, 0.019, 0.017);
  vec3 dusk = vec3(0.085, 0.050, 0.030);
  vec3 ember = vec3(0.44, 0.185, 0.065);
  vec3 col = mix(night, dusk, smoothstep(1.0, 0.52, uv.y));

  // Ember band along the horizon
  float band = exp(-pow((uv.y - horizon - 0.015) * 5.2, 2.0));
  col = mix(col, ember, band * 0.72);

  // Warm core glow right of centre
  vec2 gp = vec2((uv.x - 0.63) * aspect, uv.y - horizon);
  col += vec3(0.55, 0.26, 0.08) * exp(-dot(gp, gp) * 7.0) * 0.5;

  // Stars above the horizon
  vec2 sp = uv * vec2(aspect * 250.0, 140.0);
  vec2 si = floor(sp);
  float sh = hash(si);
  float star = smoothstep(0.975, 1.0, sh) * smoothstep(horizon + 0.07, horizon + 0.3, uv.y);
  float tw = 0.55 + 0.45 * sin(t * 1.4 + sh * 40.0);
  col += vec3(0.9, 0.78, 0.6) * star * tw;

  // Green plasma veil drifting near horizon-left
  vec2 pp = vec2((uv.x + 0.02) * aspect, uv.y * 1.9);
  float veil = fbm(vec2(pp.x * 1.2 - t * 0.025, pp.y * 2.4 + t * 0.03));
  float vmask = smoothstep(0.5, 0.82, veil)
    * exp(-pow((uv.y - horizon - 0.11) * 7.5, 2.0))
    * smoothstep(0.95, 0.15, uv.x);
  col += vec3(0.23, 0.55, 0.15) * vmask * 0.6;

  // Far ridge
  float h1 = horizon + 0.055 + ridge(pp.x * 1.8 + 3.1 + sway.x * 3.0, 4.2);
  if (uv.y < h1) {
    vec3 rock = mix(vec3(0.075, 0.045, 0.028), vec3(0.03, 0.02, 0.015), smoothstep(h1, horizon - 0.1, uv.y));
    rock += vec3(0.45, 0.2, 0.07) * exp(-pow((h1 - uv.y) * 42.0, 2.0)) * 0.5;
    col = mix(col, rock, smoothstep(0.0, 0.02, h1 - uv.y));
  }

  // Near dunes
  float h2 = horizon - 0.055 + ridge(pp.x * 2.9 + 9.0 + sway.x * 5.0, 11.5);
  if (uv.y < h2) {
    vec3 dune = mix(vec3(0.032, 0.022, 0.016), vec3(0.015, 0.011, 0.009), smoothstep(h2, 0.0, uv.y));
    col = mix(col, dune, smoothstep(0.0, 0.012, h2 - uv.y));
  }

  // Horizon dust haze
  col += vec3(0.35, 0.16, 0.06) * exp(-pow((uv.y - horizon) * 16.0, 2.0)) * 0.22;

  // CRT scanlines, grain, vignette
  col *= 0.92 + 0.08 * step(0.5, fract(gl_FragCoord.y * 0.5));
  col += (hash(gl_FragCoord.xy * 0.37 + floor(t * 20.0)) - 0.5) * 0.03;
  vec2 q = uv - 0.5;
  col *= 1.0 - 0.62 * dot(q, q);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function HeroShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uPtr = gl.getUniformLocation(prog, "uPtr");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = true;
    let start = performance.now();
    let ptr = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const draw = (t: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uPtr, ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const loop = (now: number) => {
      ptr.x += (target.x - ptr.x) * 0.06;
      ptr.y += (target.y - ptr.y) * 0.06;
      resize();
      draw(reduce.matches ? 12.0 : (now - start) / 1000);
      if (visible && !reduce.matches) raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !reduce.matches) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    reduce.addEventListener("change", () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    });
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
