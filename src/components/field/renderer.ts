/**
 * Campo vetorial (WebGL2, sem dependências).
 *
 * Metáfora: um espaço de embeddings com clusters isolados (tenants).
 * O cursor é a consulta: o renderer acha o cluster mais próximo e liga
 * a consulta aos top-k vizinhos SÓ dentro dele. Nunca cruza tenants,
 * do mesmo jeito que o retrieval do case 01 exige hotel_id por contrato.
 */

export type FieldCluster = {
  id: string;
  label: string;
  /** centro no espaço do mundo, aproximadamente em [-1.4, 1.4] */
  center: [number, number, number];
  /** espalhamento do cluster */
  spread: number;
  count: number;
};

export type FieldOptions = {
  clusters: FieldCluster[];
  /** cores dos clusters, rgb 0-1 */
  colors: [number, number, number][];
  accent: [number, number, number];
  k?: number;
  reducedMotion?: boolean;
  /** consulta autônoma (touch / sem mouse) */
  autopilot?: boolean;
};

export type FieldFrame = {
  /** cluster ativo (consulta escopada) ou -1 */
  active: number;
  /** posição da consulta em px relativos ao canvas */
  query: { x: number; y: number } | null;
  /** centros dos clusters projetados (px) */
  centers: { x: number; y: number; depth: number }[];
  /** distância média (normalizada) dos top-k */
  meanDistance: number;
  k: number;
};

const VERT_POINTS = /* glsl */ `#version 300 es
precision highp float;
in vec3 a_pos;
in float a_phase;
in float a_cluster;
in float a_size;
uniform float u_time;
uniform vec4 u_rot;      // cosA, sinA, cosB, sinB
uniform vec3 u_cam;      // distance, focal, aspect
uniform float u_dpr;
uniform float u_active;
uniform float u_drift;
uniform vec3 u_colors[8];
uniform vec3 u_accent;
uniform int u_hi[12];
uniform int u_hiCount;
uniform float u_reveal;
out vec4 v_color;
out float v_core;

vec3 drift(vec3 p, float ph, float t) {
  return p + u_drift * vec3(
    sin(t * 0.61 + ph),
    cos(t * 0.53 + ph * 1.31),
    sin(t * 0.47 + ph * 0.73)
  );
}

void main() {
  vec3 p = drift(a_pos, a_phase, u_time);
  float x1 = p.x * u_rot.x + p.z * u_rot.y;
  float z1 = -p.x * u_rot.y + p.z * u_rot.x;
  float y2 = p.y * u_rot.z - z1 * u_rot.w;
  float z2 = p.y * u_rot.w + z1 * u_rot.z;
  float w = u_cam.x - z2;
  gl_Position = vec4(x1 * u_cam.y / u_cam.z, y2 * u_cam.y, 0.0, w);

  int ci = int(a_cluster + 0.5);
  vec3 col = u_colors[ci];
  float depth = clamp((z2 + 1.6) / 3.2, 0.0, 1.0);
  float alpha = mix(0.38, 1.0, depth);

  bool hi = false;
  for (int i = 0; i < 12; i++) {
    if (i >= u_hiCount) break;
    if (u_hi[i] == gl_VertexID) { hi = true; }
  }

  float size = a_size * (0.75 + depth * 0.9);
  v_core = 0.0;
  if (u_active >= 0.0) {
    if (abs(a_cluster - u_active) < 0.5) {
      alpha = min(1.0, alpha * 1.25);
    } else {
      alpha *= 0.28;
    }
  }
  if (hi) {
    col = u_accent;
    alpha = 1.0;
    size *= 2.3;
    v_core = 1.0;
  }

  // revelação inicial por fase (pontos acendem em ondas)
  float r = smoothstep(a_phase / 6.2831 * 0.8, a_phase / 6.2831 * 0.8 + 0.2, u_reveal);
  alpha *= r;

  v_color = vec4(col, alpha);
  gl_PointSize = size * u_dpr * (5.4 / w);
}
`;

const FRAG_POINTS = /* glsl */ `#version 300 es
precision highp float;
in vec4 v_color;
in float v_core;
out vec4 o;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  float core = smoothstep(0.22, 0.0, d);
  float a = v_color.a * (soft * soft + core * (0.6 + v_core));
  o = vec4(v_color.rgb * a, a);
}
`;

const VERT_LINES = /* glsl */ `#version 300 es
precision highp float;
in vec2 a_ndc;
in float a_alpha;
out float v_alpha;
void main() {
  v_alpha = a_alpha;
  gl_Position = vec4(a_ndc, 0.0, 1.0);
}
`;

const FRAG_LINES = /* glsl */ `#version 300 es
precision highp float;
in float v_alpha;
uniform vec3 u_accent;
out vec4 o;
void main() {
  o = vec4(u_accent * v_alpha, v_alpha);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`shader: ${log}`);
  }
  return s;
}

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(`link: ${gl.getProgramInfoLog(p)}`);
  }
  return p;
}

/** PRNG determinístico: o campo é sempre o mesmo em todo carregamento. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const DRIFT = 0.018;
const CAM_DISTANCE = 3.4;
const FOCAL = 1.9;

export class FieldRenderer {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private opts: Required<Omit<FieldOptions, "clusters" | "colors" | "accent">> &
    Pick<FieldOptions, "clusters" | "colors" | "accent">;

  private pointsProg: WebGLProgram;
  private linesProg: WebGLProgram;
  private pointsVao: WebGLVertexArrayObject;
  private linesVao: WebGLVertexArrayObject;
  private linesBuf: WebGLBuffer;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private ul: Record<string, WebGLUniformLocation | null> = {};

  private base: Float32Array;
  private phase: Float32Array;
  private clusterOf: Float32Array;
  private ranges: { start: number; count: number }[] = [];
  private total = 0;

  private width = 1;
  private height = 1;
  private dpr = 1;
  private raf = 0;
  private running = false;
  private t0 = performance.now();
  private time = 0;
  private reveal = 0;

  private pointer: { x: number; y: number } | null = null;
  private smoothPointer = { x: 0, y: 0 };
  private tilt = { x: 0, y: 0 };
  private auto = { t: 0, target: 0 };
  private hi: number[] = [];
  private lineData = new Float32Array(12 * 2 * 3);

  onFrame?: (f: FieldFrame) => void;

  constructor(canvas: HTMLCanvasElement, options: FieldOptions) {
    const gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("webgl2 indisponível");
    this.gl = gl;
    this.canvas = canvas;
    this.opts = {
      k: 8,
      reducedMotion: false,
      autopilot: false,
      ...options,
    };

    // ---- dados determinísticos
    const rand = mulberry32(20260611);
    this.total = options.clusters.reduce((a, c) => a + c.count, 0);
    this.base = new Float32Array(this.total * 3);
    this.phase = new Float32Array(this.total);
    this.clusterOf = new Float32Array(this.total);
    const size = new Float32Array(this.total);
    let i = 0;
    options.clusters.forEach((c, ci) => {
      this.ranges.push({ start: i, count: c.count });
      for (let n = 0; n < c.count; n++, i++) {
        // mistura de gaussiana (núcleo) e casca (halo) para clusters orgânicos
        const halo = rand() < 0.22;
        const s = c.spread * (halo ? 1.9 : 1);
        this.base[i * 3] = c.center[0] + gaussian(rand) * s;
        this.base[i * 3 + 1] = c.center[1] + gaussian(rand) * s * 0.8;
        this.base[i * 3 + 2] = c.center[2] + gaussian(rand) * s;
        this.phase[i] = rand() * Math.PI * 2;
        this.clusterOf[i] = ci;
        size[i] = halo ? 1.4 + rand() * 1.2 : 2 + rand() * 2.6;
      }
    });

    // ---- programas
    this.pointsProg = program(gl, VERT_POINTS, FRAG_POINTS);
    this.linesProg = program(gl, VERT_LINES, FRAG_LINES);
    for (const name of [
      "u_time", "u_rot", "u_cam", "u_dpr", "u_active", "u_drift",
      "u_colors", "u_accent", "u_hi", "u_hiCount", "u_reveal",
    ]) {
      this.u[name] = gl.getUniformLocation(this.pointsProg, name);
    }
    this.ul.u_accent = gl.getUniformLocation(this.linesProg, "u_accent");

    // ---- VAO pontos
    this.pointsVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.pointsVao);
    const attr = (name: string, data: Float32Array, sizeN: number) => {
      const loc = gl.getAttribLocation(this.pointsProg, name);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, sizeN, gl.FLOAT, false, 0, 0);
    };
    attr("a_pos", this.base, 3);
    attr("a_phase", this.phase, 1);
    attr("a_cluster", this.clusterOf, 1);
    attr("a_size", size, 1);

    // ---- VAO linhas (dinâmico)
    this.linesVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.linesVao);
    this.linesBuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.linesBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.lineData.byteLength, gl.DYNAMIC_DRAW);
    const lNdc = gl.getAttribLocation(this.linesProg, "a_ndc");
    const lAlpha = gl.getAttribLocation(this.linesProg, "a_alpha");
    gl.enableVertexAttribArray(lNdc);
    gl.vertexAttribPointer(lNdc, 2, gl.FLOAT, false, 12, 0);
    gl.enableVertexAttribArray(lAlpha);
    gl.vertexAttribPointer(lAlpha, 1, gl.FLOAT, false, 12, 8);
    gl.bindVertexArray(null);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    if (this.opts.reducedMotion) this.reveal = 2;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (!this.running) this.draw();
  }

  setPointer(p: { x: number; y: number } | null) {
    this.pointer = p;
  }

  /** força a consulta num cluster (ex.: hover numa linha da lista de projetos) */
  private forced = -1;
  focusCluster(index: number) {
    this.forced = index;
    if (!this.running) this.draw();
  }

  /** pausa o movimento automático (WCAG 2.2.2); o cursor continua funcionando */
  private paused = false;
  setPaused(paused: boolean) {
    this.paused = paused;
    if (!this.running) this.draw();
  }

  start() {
    if (this.running || this.opts.reducedMotion) {
      this.draw();
      return;
    }
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
    this.onFrame = undefined;
    // não chamar loseContext(): em dev o React remonta no mesmo canvas
    const gl = this.gl;
    gl.deleteProgram(this.pointsProg);
    gl.deleteProgram(this.linesProg);
    gl.deleteVertexArray(this.pointsVao);
    gl.deleteVertexArray(this.linesVao);
    gl.deleteBuffer(this.linesBuf);
  }

  // ---------- projeção na CPU (espelha o vertex shader)
  private rot = { ca: 1, sa: 0, cb: 1, sb: 0 };

  private project(x: number, y: number, z: number, ph: number, out: { x: number; y: number; w: number; z: number }) {
    const t = this.time;
    const d = this.opts.reducedMotion ? 0 : DRIFT;
    const px = x + d * Math.sin(t * 0.61 + ph);
    const py = y + d * Math.cos(t * 0.53 + ph * 1.31);
    const pz = z + d * Math.sin(t * 0.47 + ph * 0.73);
    const { ca, sa, cb, sb } = this.rot;
    const x1 = px * ca + pz * sa;
    const z1 = -px * sa + pz * ca;
    const y2 = py * cb - z1 * sb;
    const z2 = py * sb + z1 * cb;
    const w = CAM_DISTANCE - z2;
    const aspect = this.width / this.height;
    out.x = (x1 * FOCAL) / aspect / w;
    out.y = (y2 * FOCAL) / w;
    out.w = w;
    out.z = z2;
    return out;
  }

  private ndcToPx(nx: number, ny: number) {
    return { x: ((nx + 1) / 2) * this.width, y: ((1 - ny) / 2) * this.height };
  }

  private draw() {
    const gl = this.gl;
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.t0) / 1000);
    this.t0 = now;
    // pausado: o campo para de girar e de derivar, mas ainda responde ao cursor
    const moving = !this.opts.reducedMotion && !this.paused;
    if (moving) this.time += dt;
    if (!this.opts.reducedMotion) this.reveal = Math.min(2, this.reveal + dt * 0.55);

    // ---- consulta: cursor ou piloto automático
    let q: { x: number; y: number } | null = this.pointer;
    if (!q && this.opts.autopilot && moving) {
      this.auto.t += dt;
      if (this.auto.t > 3.2) {
        this.auto.t = 0;
        this.auto.target = (this.auto.target + 1) % this.opts.clusters.length;
      }
    }

    // parallax suave
    const target = this.pointer
      ? { x: this.pointer.x / this.width - 0.5, y: this.pointer.y / this.height - 0.5 }
      : { x: 0, y: 0 };
    this.tilt.x += (target.x - this.tilt.x) * 0.04;
    this.tilt.y += (target.y - this.tilt.y) * 0.04;
    const a = (this.opts.reducedMotion ? 0.35 : this.time * 0.035 + 0.35) + this.tilt.x * 0.35;
    const b = 0.18 + this.tilt.y * 0.2;
    this.rot = { ca: Math.cos(a), sa: Math.sin(a), cb: Math.cos(b), sb: Math.sin(b) };

    // ---- centros projetados
    const tmp = { x: 0, y: 0, w: 0, z: 0 };
    const centers = this.opts.clusters.map((c) => {
      this.project(c.center[0], c.center[1], c.center[2], 0, tmp);
      const px = this.ndcToPx(tmp.x, tmp.y);
      return { x: px.x, y: px.y, depth: tmp.z };
    });

    if (!q && this.opts.autopilot && moving) {
      const c = centers[this.auto.target];
      const wobble = 38;
      q = {
        x: c.x + Math.cos(this.time * 0.9) * wobble,
        y: c.y + Math.sin(this.time * 1.3) * wobble * 0.6,
      };
    }
    if (q) {
      this.smoothPointer.x += (q.x - this.smoothPointer.x) * 0.22;
      this.smoothPointer.y += (q.y - this.smoothPointer.y) * 0.22;
    }

    // ---- escopo: cluster mais próximo (o "tenant" da consulta)
    let active = -1;
    if (this.forced >= 0) {
      active = this.forced;
    } else if (q) {
      let best = Infinity;
      centers.forEach((c, i) => {
        const d = Math.hypot(c.x - this.smoothPointer.x, c.y - this.smoothPointer.y);
        if (d < best) {
          best = d;
          active = i;
        }
      });
      const reach = Math.min(this.width, this.height) * 0.42;
      if (best > reach) active = -1;
    }

    // ---- top-k só dentro do cluster ativo
    this.hi = [];
    let meanDistance = 0;
    let lineCount = 0;
    const origin =
      this.forced >= 0 && !q
        ? { x: centers[this.forced].x, y: centers[this.forced].y }
        : this.smoothPointer;
    if (active >= 0) {
      const { start, count } = this.ranges[active];
      const k = this.opts.k;
      const best: { i: number; d: number; nx: number; ny: number }[] = [];
      for (let i = start; i < start + count; i++) {
        this.project(this.base[i * 3], this.base[i * 3 + 1], this.base[i * 3 + 2], this.phase[i], tmp);
        const px = this.ndcToPx(tmp.x, tmp.y);
        const d = Math.hypot(px.x - origin.x, px.y - origin.y);
        if (best.length < k || d < best[best.length - 1].d) {
          best.push({ i, d, nx: tmp.x, ny: tmp.y });
          best.sort((m, n) => m.d - n.d);
          if (best.length > k) best.pop();
        }
      }
      const ox = (origin.x / this.width) * 2 - 1;
      const oy = 1 - (origin.y / this.height) * 2;
      const diag = Math.hypot(this.width, this.height);
      best.forEach((p, n) => {
        this.hi.push(p.i);
        meanDistance += p.d / diag;
        const alpha = 0.9 * (1 - n / (k + 4));
        this.lineData.set([ox, oy, alpha, p.nx, p.ny, alpha * 0.35], lineCount * 6);
        lineCount++;
      });
      meanDistance /= Math.max(1, best.length);
    }

    // ---- desenho
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (lineCount > 0) {
      gl.useProgram(this.linesProg);
      gl.uniform3fv(this.ul.u_accent, this.opts.accent);
      gl.bindVertexArray(this.linesVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.linesBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lineData.subarray(0, lineCount * 6));
      gl.drawArrays(gl.LINES, 0, lineCount * 2);
    }

    gl.useProgram(this.pointsProg);
    gl.uniform1f(this.u.u_time, this.time);
    gl.uniform4f(this.u.u_rot, this.rot.ca, this.rot.sa, this.rot.cb, this.rot.sb);
    gl.uniform3f(this.u.u_cam, CAM_DISTANCE, FOCAL, this.width / this.height);
    gl.uniform1f(this.u.u_dpr, this.dpr);
    gl.uniform1f(this.u.u_active, active);
    gl.uniform1f(this.u.u_drift, this.opts.reducedMotion ? 0 : DRIFT);
    gl.uniform1f(this.u.u_reveal, this.reveal);
    const flat = new Float32Array(24);
    this.opts.colors.slice(0, 8).forEach((c, i) => flat.set(c, i * 3));
    gl.uniform3fv(this.u.u_colors, flat);
    gl.uniform3fv(this.u.u_accent, this.opts.accent);
    const hi = new Int32Array(12).fill(-1);
    this.hi.slice(0, 12).forEach((v, i) => (hi[i] = v));
    gl.uniform1iv(this.u.u_hi, hi);
    gl.uniform1i(this.u.u_hiCount, Math.min(12, this.hi.length));
    gl.bindVertexArray(this.pointsVao);
    gl.drawArrays(gl.POINTS, 0, this.total);
    gl.bindVertexArray(null);

    this.onFrame?.({
      active,
      query: q || this.forced >= 0 ? { x: origin.x, y: origin.y } : null,
      centers,
      meanDistance,
      k: this.hi.length,
    });
  }
}
