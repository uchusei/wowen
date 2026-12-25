import { between, clamp, colorOf, ease, isCalm, onNewWidth, opening } from "./motion";

type Shape = Record<"bend" | "bendRate" | "ripple" | "rippleRate" | "swell" | "swellRate" | "lean" | "fan" | "drip" | "dripRate" | "middle", number>;

const either = (low: number, high: number) => between(low, high) * (Math.random() < 0.5 ? -1 : 1);

/** The ways the title can warp. Each value is drawn anew between two numbers. */
const ways: (() => Partial<Shape>)[] = [
  // Seaweed: long, slow waves.
  () => ({ bend: either(0.7, 1.1), bendRate: between(1.2, 2), ripple: either(0.05, 0.25), lean: either(0, 0.4), drip: between(0.2, 0.45), dripRate: between(0.9, 1.6) }),
  // Ribbon: it twists, thin and wide by turns.
  () => ({ swell: either(0.5, 0.65), swellRate: between(1.6, 2.6), bend: either(0.2, 0.5), bendRate: between(1.2, 2.2), drip: between(0.05, 0.25) }),
  // Rain: straight threads, each to its own depth.
  () => ({ drip: between(0.7, 0.95), dripRate: between(1.8, 3.4), bend: either(0, 0.12), ripple: either(0, 0.06) }),
  // Wind: everything is swept to one side.
  () => ({ lean: Math.random() < 0.3 ? between(-1.6, -0.8) : between(1.4, 3), bend: either(0.1, 0.35), bendRate: between(1.5, 2.6), drip: between(0.2, 0.5), dripRate: between(0.5, 1.1) }),
  // Funnel: it is drawn together towards a point, or spreads out from it.
  () => ({ fan: Math.random() < 0.6 ? between(-0.66, -0.5) : between(0.5, 0.9), middle: between(0.25, 0.7), bend: either(0.15, 0.5), bendRate: between(1.4, 2.6), drip: between(0.1, 0.35) }),
  // Static: short, tight waves.
  () => ({ ripple: either(0.28, 0.42), rippleRate: between(5, 7.5), bend: either(0.1, 0.4), bendRate: between(0.8, 1.6), drip: between(0.2, 0.5), dripRate: between(1.4, 2.8) }),
];

const vertex = "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }";
const fragment = `
  precision highp float;
  uniform sampler2D ink;
  uniform vec2 canvas, inkSize, rows, bands;
  uniform vec3 color;
  uniform float size, room, deepest, stretch, wild, phase, swing, slip, shown;
  uniform float bend, bendRate, ripple, rippleRate, swell, swellRate, lean, fan, drip, dripRate, middle;
  float letters(vec2 at) {
    float em = at.y / size;
    // How far into the drawn-out part this is: 0 in the upper half, 1 in the lower.
    float into = smoothstep(rows.x - size * 0.3, rows.y + stretch, at.y);
    float force = wild * into;
    float wave = bend * sin(em * bendRate - phase) + ripple * sin(em * rippleRate + phase * 1.6) + lean * into;
    float x = at.x - size * (force * wave + swing * into * into);
    // It swells, narrows, and fans out around a middle of its own.
    float center = inkSize.x * middle;
    x = center + (x - center) / max(0.3, 1.0 + force * (fan * into + swell * sin(em * swellRate + phase)));
    // Every part of the word reaches its own depth.
    float along = x / size;
    float own = stretch * (1.0 + wild * drip * (0.7 * sin(along * dripRate + phase * 0.8) + 0.3 * sin(along * dripRate * 2.7 - phase)));
    own = max(0.0, own) / pow(1.0 + pow(max(0.0, own) / deepest, 4.0), 0.25);
    x -= slip * (step(bands.x, at.y) * step(at.y, bands.x + size * 0.1) - 0.6 * step(bands.y, at.y) * step(at.y, bands.y + size * 0.06));
    float span = rows.y - rows.x;
    float y = at.y < rows.x ? at.y : at.y > rows.y + own ? at.y - own
      : mix(at.y, rows.x + 0.5 + (at.y - rows.x) / (span + own) * (span - 1.0), min(1.0, own / span));
    vec2 place = vec2(x, y) / inkSize;
    return texture2D(ink, place).a * step(0.0, place.x) * step(place.x, 1.0) * step(0.0, place.y) * step(place.y, 1.0);
  }
  void main() {
    vec2 at = vec2(gl_FragCoord.x - room, canvas.y - gl_FragCoord.y);
    // Out of focus, and gone, before it reaches the first post.
    float near = clamp((at.y - inkSize.y) / deepest, 0.0, 1.0);
    float haze = max(smoothstep(0.05, 0.85, near), 1.0 - shown);
    float radius = size * 0.24 * haze;
    float alpha = 0.0;
    if (radius < 0.6) alpha = letters(at);
    else {
      float total = 0.0;
      for (int tap = 0; tap < 40; tap++) {
        float share = (float(tap) + 0.5) / 40.0;
        float angle = float(tap) * 2.39996;
        float weight = exp(-2.2 * share);
        alpha += letters(at + radius * sqrt(share) * vec2(cos(angle), sin(angle))) * weight;
        total += weight;
      }
      alpha /= total;
    }
    alpha *= shown * (1.0 - smoothstep(0.45, 0.95, near));
    gl_FragColor = vec4(color * alpha, alpha);
  }`;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return program;
}

/** The rows where the letters are only their stems. Those can be drawn out cleanly. */
function findStems(pen: CanvasRenderingContext2D, baseline: number, size: number, scale: number) {
  const first = Math.round((baseline - size * 0.42) * scale);
  const last = Math.round((baseline - size * 0.06) * scale);
  const span = Math.max(3, Math.round(size * 0.035 * scale));
  const { width } = pen.canvas;
  const { data } = pen.getImageData(0, first, width, last - first);
  const lines = Array.from({ length: last - first }, (_, row) => Array.from({ length: width }, (__, x) => data[(row * width + x) * 4 + 3]));
  const weight = lines.map((line) => line.reduce((sum, value) => sum + value, 0));
  const thinnest = Math.min(...weight);
  const cost = lines.map((line, index) => line.reduce((sum, value, x) => sum + Math.abs(value - (lines[index + 1] ?? line)[x]), 0)
    + (weight[index] > thinnest * 1.06 ? Infinity : 0));
  let best = 0;
  let lowest = Infinity;
  for (let start = 0; start + span < cost.length; start += 1) {
    const total = cost.slice(start, start + span).reduce((sum, value) => sum + value, 0);
    if (total < lowest) [best, lowest] = [start, total];
  }
  return [first + best, first + best + span];
}


/**
 * Warps a title by depth. It stands still when the page opens, apart from one short glitch. On the way down its upper
 * half follows the page, its lower half hangs on, and everything between them is drawn out, bent, and twisted.
 * `floor` is what the title may reach down to. Returns what stops it.
 */
export function warpTitle(title: HTMLElement, canvas: HTMLCanvasElement, floor: () => number) {
  const gl = isCalm() ? null : canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  const program = gl && createProgram(gl);
  const ink = document.createElement("canvas");
  const pen = ink.getContext("2d", { willReadFrequently: true });
  if (!gl || !program || !pen) return () => {};
  const scale = Math.min(2, devicePixelRatio || 1);
  let size = 0;
  let height = 0;
  let deepest = 0;
  let pull = 0;
  let speed = 0;
  let slip = 0;
  let swing = 0;
  let phase = 0;
  let bands = [0, 0];
  let lastY = scrollY;
  let lastTime = 0;
  let frame = 0;
  let stillFor = Infinity;
  let opened = scrollY < 10 ? 0 : Infinity;
  let way = -1;
  let target = change();
  let shape = { ...target };

  const locations = new Map<string, WebGLUniformLocation | null>();
  const set = (name: string, ...values: number[]) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    const location = locations.get(name) ?? null;
    if (values.length === 1) gl.uniform1f(location, values[0]);
    else if (values.length === 2) gl.uniform2f(location, values[0], values[1]);
    else gl.uniform3f(location, values[0], values[1], values[2]);
  };

  /** Never the same way twice in a row. */
  function change(): Shape {
    way = (way + 1 + Math.floor(Math.random() * (way < 0 ? ways.length : ways.length - 1))) % ways.length;
    return { bend: 0, bendRate: 1.8, ripple: 0, rippleRate: 4.3, swell: 0, swellRate: 2.4, lean: 0, fan: 0, drip: 0.2, dripRate: 1.4, middle: between(0.3, 0.7), ...ways[way]() };
  }

  const prepare = () => {
    const text = title.textContent;
    const style = getComputedStyle(title);
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0";
    title.prepend(probe);
    const box = title.getBoundingClientRect();
    const baseline = probe.getBoundingClientRect().bottom - box.top;
    probe.remove();
    size = parseFloat(style.fontSize);
    height = Math.ceil(baseline + size * 0.3);
    // The canvas is as wide as the page, so that nothing sticks out sideways.
    const room = box.left;
    // Down to what comes next on the page, and no further.
    deepest = Math.max(size, floor() - box.top - height);
    const font = `${style.fontWeight} ${size * scale}px ${style.fontFamily}`;
    pen.font = font;
    ink.width = (Math.ceil(pen.measureText(text).width / scale) + 4) * scale;
    ink.height = height * scale;
    pen.font = font;
    pen.fillStyle = "#fff";
    pen.fillText(text, 0, baseline * scale);
    const rows = findStems(pen, baseline, size, scale);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
    canvas.width = document.documentElement.clientWidth * scale;
    canvas.height = Math.ceil((height + deepest) * scale);
    canvas.style.cssText = `left:${-room}px;width:${canvas.width / scale}px;height:${canvas.height / scale}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    set("canvas", canvas.width, canvas.height);
    set("inkSize", ink.width, ink.height);
    set("rows", rows[0], rows[1]);
    set("size", size * scale);
    set("room", room * scale);
    set("deepest", deepest * scale);
    set("color", ...colorOf("--wowen-neutral-100").map((value) => value / 255));
  };

  const step = (time: number) => {
    const passed = lastTime ? Math.min(48, time - lastTime) : 16.7;
    const beat = passed / 16.7;
    lastTime = time;
    opened += passed;
    const y = scrollY;
    const moved = y - lastY;
    lastY = y;
    // A new scroll warps it in a new way. From the top it starts there, further down it changes into it.
    if (moved && stillFor > 160) target = change();
    stillFor = moved ? 0 : stillFor + passed;
    if (pull < 2) shape = { ...target };
    const turn = 1 - Math.exp(-Math.abs(moved) / 70);
    (Object.keys(shape) as (keyof Shape)[]).forEach((name) => { shape[name] += (target[name] - shape[name]) * turn; });
    phase += moved * 0.013;
    // The lower half is heavy: it follows on a loose spring, and swings past before it settles.
    const wanted = Math.min(y, deepest * 1.1) * 0.86;
    speed = (speed + (wanted - pull) * 0.13 * beat) * 0.72 ** beat;
    pull += speed * beat;
    swing += (clamp(speed * 0.03, -0.8, 0.8) - swing) * Math.min(1, 0.2 * beat);

    const glitch = opening.find(({ start, length }) => opened >= start && opened < start + length);
    const jolt = glitch ? glitch.slip * size : clamp(moved * 0.1, -size * 0.06, size * 0.06);
    if (Math.sign(jolt) !== Math.sign(slip)) bands = [height * (0.25 + Math.random() * 0.2), height * (0.5 + Math.random() * 0.25)];
    slip = glitch ? jolt : Math.abs(jolt) < 0.5 ? 0 : jolt;

    const stretch = Math.max(0, pull);
    const shown = 1 - ease((y / deepest - 0.75) / 0.6);
    const isWarped = stretch > 0.4 || slip !== 0;
    title.classList.toggle("is-moving", isWarped || shown < 1);
    if (isWarped || shown < 1) {
      set("stretch", stretch * scale);
      set("wild", ease(stretch / (deepest * 0.55)));
      set("phase", phase);
      Object.entries(shape).forEach(([name, value]) => set(name, value));
      set("swing", swing);
      set("slip", slip * scale);
      set("bands", (bands[0] + (stretch > 4 ? stretch * 0.3 : 0)) * scale, (bands[1] + (stretch > 4 ? stretch * 0.7 : 0)) * scale);
      set("shown", shown);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const isStill = opened > 900 && moved === 0 && slip === 0 && Math.abs(speed) < 0.03 && Math.abs(swing) < 0.002 && Math.abs(wanted - pull) < 0.2;
    frame = isStill ? 0 : requestAnimationFrame(step);
  };

  const start = () => {
    if (frame) return;
    lastTime = 0;
    frame = requestAnimationFrame(step);
  };

  let stopWidth = () => {};
  let isStopped = false;
  // The letters can only be drawn once the font is here.
  void document.fonts.ready.then(() => {
    if (isStopped) return;
    prepare();
    start();
    addEventListener("scroll", start, { passive: true });
    stopWidth = onNewWidth(() => { prepare(); start(); });
  });
  return () => {
    isStopped = true;
    removeEventListener("scroll", start);
    stopWidth();
    cancelAnimationFrame(frame);
    title.classList.remove("is-moving");
    gl.deleteProgram(program);
  };
}
