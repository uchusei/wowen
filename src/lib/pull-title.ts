import { between, clamp, colorOf, ease, isCalm, mix, onNewWidth, onScroll, opening } from "./motion";

type Stroke = { from: number; to: number };
type Cut = { x: number; strokes: Stroke[]; ink: number };
type Line = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  ink: HTMLCanvasElement;
  /** How far the line can be pulled, in CSS pixels. */
  full: number;
  cuts: Cut[];
  cut?: Cut;
  fibres: Fibre[];
  green: number;
};
type Fibre = { middle: number; thick: number; own: number; phase: number };
type Hang = (at: number, fibre: Fibre) => number;

/** The ways the fibres can hang. Never the same twice in a row. */
const ways: (() => Hang)[] = [
  // Slack: each fibre hangs by its own weight.
  () => { const sag = between(0.1, 0.2); return (at, fibre) => Math.sin(Math.PI * at) * sag * (0.4 + fibre.own * 1.5); },
  // Twisted: they turn around each other.
  () => { const turns = Math.round(between(2, 5)); const wide = between(0.1, 0.17); return (at, fibre) => Math.sin(at * Math.PI * 2 * turns + fibre.phase) * wide; },
  // Waves: they travel together, and drift apart.
  () => { const waves = between(1.2, 2.6); const high = between(0.12, 0.2); return (at, fibre) => Math.sin(at * Math.PI * 2 * waves + fibre.own * 1.8) * high; },
  // Frayed: every fibre goes its own way.
  () => (at, fibre) => (Math.sin(at * Math.PI * (2 + fibre.own * 4) + fibre.phase) * 0.13 + (fibre.own - 0.5) * 0.24) * Math.sin(Math.PI * at),
];
let lastWay = -1;
function anotherWay() {
  lastWay = (lastWay + 1 + Math.floor(Math.random() * (ways.length - 1))) % ways.length;
  return ways[lastWay]();
}

const rgb = (color: number[]) => `rgb(${color.map(Math.round).join(" ")})`;

/** Columns that only cross thin, lying strokes, such as the middle of an e. There a letter can be drawn out. */
function findCuts(pen: CanvasRenderingContext2D, size: number, scale: number): Cut[] {
  const { data, width, height } = pen.getImageData(0, 0, pen.canvas.width, pen.canvas.height);
  const thickest = size * 0.125 * scale;
  const cuts: Cut[] = [];
  let group: Cut[] = [];
  const close = () => {
    if (group.length > size * 0.07 * scale) {
      const thinnest = Math.min(...group.map((column) => column.ink));
      const best = group.filter((column) => column.ink <= thinnest * 1.02);
      cuts.push(best[Math.floor(best.length / 2)]);
    }
    group = [];
  };
  for (let x = 0; x < width; x += 1) {
    const strokes: Stroke[] = [];
    let start = -1;
    let sum = 0;
    for (let y = 0; y <= height; y += 1) {
      const isInk = y < height && data[(y * width + x) * 4 + 3] > 127;
      if (isInk) sum += 1;
      if (isInk && start < 0) start = y;
      if (!isInk && start >= 0) { strokes.push({ from: start, to: y }); start = -1; }
    }
    const isGood = strokes.length && strokes.every(({ from, to }) => to - from <= thickest);
    if (!isGood || (group.length && group[0].strokes.length !== strokes.length)) close();
    if (isGood) group.push({ x, strokes, ink: sum });
  }
  close();
  return cuts;
}

/**
 * Pulls a title apart into threads. Each line of it is cut through one of its letters. The rest of the line moves to the
 * edge, and the strokes of the cut letter are drawn out between the two halves, down to single fibres.
 * `edge` is how far to the right it may be pulled, from the left of the window. Returns what stops it.
 */
export function pullTitle(title: HTMLElement, { edge, hasGreenThread }: { edge: () => number; hasGreenThread: boolean }) {
  if (isCalm()) return () => {};
  const scale = Math.min(2, devicePixelRatio || 1);
  const white = colorOf("--wowen-neutral-100");
  const green = colorOf("--wowen-signal-green");
  let lines: Line[] = [];
  let size = 0;
  let hang = anotherWay();
  /** From 0, sewn together, to 1, pulled all the way. */
  let pulled = 0;
  let swing = 0;
  let slip = 0;
  let band = 0.5;
  let time = 0;
  let lastY = 0;
  let lastTime = 0;
  let frame = 0;

  /** Cuts every line somewhere by chance, and gives the fibres a new way to hang. */
  const cut = () => {
    hang = anotherWay();
    lines.forEach((line) => {
      const others = line.cuts.filter((item) => item !== line.cut);
      const rich = others.filter((item) => item.strokes.length > 1);
      const choice = [rich, others, line.cuts].find((group) => group.length);
      if (!choice) return;
      line.cut = choice[Math.floor(Math.random() * choice.length)];
      line.fibres = line.cut.strokes.flatMap(({ from, to }) => {
        const thick = (to - from) / 3;
        return [0, 1, 2].map((index) => ({ middle: from + thick * (index + 0.5), thick, own: Math.random(), phase: Math.random() * Math.PI * 2 }));
      });
      line.green = Math.floor(Math.random() * line.fibres.length);
    });
  };

  /** Finds the lines of the title, and draws each once. */
  const measure = () => {
    lines.forEach((line) => line.canvas.remove());
    lines = [];
    const node = title.firstChild;
    if (!node) return;
    const text = title.textContent;
    const style = getComputedStyle(title);
    size = parseFloat(style.fontSize);
    const box = title.getBoundingClientRect();
    const range = document.createRange();
    const places: { text: string; top: number; bottom: number; left: number; right: number }[] = [];
    [...text.matchAll(/\S+/g)].forEach((word) => {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const place = range.getClientRects()[0];
      const last = places.at(-1);
      if (last && Math.abs(last.top - place.top) < 4) { last.text += ` ${word[0]}`; last.right = place.right; } else places.push({ text: word[0], top: place.top, bottom: place.bottom, left: place.left, right: place.right });
    });
    const room = size * 0.5;
    lines = places.flatMap((line) => {
      const ink = document.createElement("canvas");
      const pen = ink.getContext("2d", { willReadFrequently: true });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!pen || !context) return [];
      const font = `${style.fontWeight} ${size * scale}px ${style.fontFamily}`;
      pen.font = font;
      const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText(line.text);
      const width = Math.ceil(line.right - line.left) + 4;
      const height = line.bottom - line.top;
      ink.width = width * scale;
      ink.height = Math.ceil((height + room * 2) * scale);
      pen.font = font;
      pen.fillStyle = "#fff";
      pen.fillText(line.text, 0, room * scale + (height * scale - up - down) / 2 + up);
      const full = Math.max(0, edge() - line.left - (line.right - line.left));
      canvas.setAttribute("aria-hidden", "true");
      canvas.width = Math.ceil((width + full) * scale);
      canvas.height = ink.height;
      canvas.style.cssText = `left:${line.left - box.left}px;top:${line.top - box.top - room}px;width:${canvas.width / scale}px;height:${canvas.height / scale}px`;
      title.append(canvas);
      return { ink, canvas, context, full, cuts: findCuts(pen, size, scale), fibres: [], green: 0 };
    });
    cut();
    paint();
  };


  const paintLine = ({ canvas, context, cut: place, fibres, full, green: greenFibre, ink }: Line) => {
    context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, canvas.width, canvas.height);
    const gap = Math.round(clamp(pulled, 0, 1.02) * full * scale);
    let greenThread: Path2D | null = null;
    if (!place) context.drawImage(ink, 0, 0);
    else {
      const { x } = place;
      context.drawImage(ink, 0, 0, x, ink.height, 0, 0, x, ink.height);
      context.drawImage(ink, x, 0, ink.width - x, ink.height, x + gap, 0, ink.width - x, ink.height);
      const type = size * scale;
      const loose = Math.min(1, gap / (type * 2.5));
      const soft = Math.min(gap / 2, type * 1.15);
      const thin = 0.65 * scale;
      const count = Math.ceil(gap / Math.max(2, Math.min(5 * scale, gap / 24)));
      context.fillStyle = "#fff";
      if (gap > 0) fibres.forEach((fibre, index) => {
        const top: [number, number][] = [];
        const bottom: [number, number][] = [];
        for (let point = 0; point <= count; point += 1) {
          const along = (point / count) * gap;
          const at = along / gap;
          const free = ease(Math.min(along, gap - along) / soft) * loose;
          const beat = Math.sin(Math.PI * at * (1 + Math.round(fibre.own * 2))) * Math.cos(time * (0.42 + fibre.own * 0.25)) * swing * 0.16;
          const y = fibre.middle + (hang(at, fibre) + beat) * type * free;
          const half = mix(fibre.thick / 2 + 0.6, thin, free);
          top.push([x + along, y - half]);
          bottom.push([x + along, y + half]);
        }
        const thread = new Path2D();
        [...top, ...bottom.reverse()].forEach(([left, y]) => thread.lineTo(left, y));
        if (hasGreenThread && index === greenFibre) greenThread = thread;
        else context.fill(thread);
      });
    }
    context.globalCompositeOperation = "source-in";
    context.fillStyle = rgb(white);
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = "source-over";
    if (greenThread && place) {
      // It takes its color on the way out of the letter.
      const reach = Math.min(0.45, (size * scale) / gap);
      const paint = context.createLinearGradient(place.x, 0, place.x + gap, 0);
      const strong = rgb(white.map((value, index) => mix(value, green[index], clamp(gap / (size * scale * 3)))));
      paint.addColorStop(0, rgb(white));
      paint.addColorStop(reach, strong);
      paint.addColorStop(1 - reach, strong);
      paint.addColorStop(1, rgb(white));
      context.fillStyle = paint;
      context.fill(greenThread);
    }
    if (!slip) return;
    // The glitch: a thin band of the title slips to the side.
    const from = Math.round(canvas.height * band);
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = Math.round(size * 0.1 * scale);
    copy.getContext("2d")?.drawImage(canvas, 0, -from);
    context.clearRect(0, from, canvas.width, copy.height);
    context.drawImage(copy, Math.round(slip * size * scale), from);
  };

  const paint = () => {
    const isPulled = pulled > 0.0008 || slip !== 0;
    title.classList.toggle("is-pulled", isPulled);
    if (isPulled) lines.forEach(paintLine);
  };

  /** Lets the threads swing until they are still. */
  const step = (now: number) => {
    const beat = lastTime ? Math.min(3, (now - lastTime) / 16.7) : 1;
    lastTime = now;
    time += beat;
    swing = swing < 0.01 ? 0 : swing * 0.955 ** beat;
    paint();
    frame = swing ? requestAnimationFrame(step) : 0;
  };

  const draw = () => {
    const y = scrollY;
    if (y > 0 && lastY <= 0) cut();
    pulled = ease(y / (innerHeight * 0.34));
    swing = Math.min(1, swing + Math.abs(y - lastY) / 160);
    lastY = y;
    if (frame) return;
    lastTime = 0;
    frame = requestAnimationFrame(step);
  };

  const stops: (() => void)[] = [];
  let isStopped = false;
  // The letters can only be drawn once the font is here.
  void document.fonts.ready.then(() => {
    if (isStopped) return;
    measure();
    stops.push(onScroll(draw), onNewWidth(measure));
    if (scrollY >= 10) return;
    const glitch = (share: number) => {
      band = between(0.35, 0.6);
      slip = scrollY < 10 ? share : 0;
      paint();
    };
    opening.forEach(({ start, length, slip: share }) => {
      const timers = [setTimeout(glitch, start, share), setTimeout(glitch, start + length, 0)];
      stops.push(() => timers.forEach(clearTimeout));
    });
  });
  return () => {
    isStopped = true;
    stops.forEach((stop) => stop());
    cancelAnimationFrame(frame);
    lines.forEach((line) => line.canvas.remove());
    title.classList.remove("is-pulled");
  };
}
