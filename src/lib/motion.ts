export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const between = (low: number, high: number) => low + Math.random() * (high - low);
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Starts and stops softly. */
export const ease = (value: number) => {
  const share = clamp(value);
  return share * share * (3 - 2 * share);
};

/** Whether the visitor has asked for less motion. */
export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const drawings = new Set<() => void>();
let frame = 0;

function drawAll() {
  frame = 0;
  drawings.forEach((draw) => draw());
}

function schedule() {
  frame ||= requestAnimationFrame(drawAll);
}

/** Draws now, and once per frame while the page is scrolled or resized. Returns what stops it. */
export function onScroll(draw: () => void) {
  if (!drawings.size) {
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
  }
  drawings.add(draw);
  schedule();
  return () => {
    drawings.delete(draw);
    if (drawings.size) return;
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

/** Calls back when the width of the page changes, but not when the address bar of a phone comes and goes. */
export function onNewWidth(change: () => void) {
  let width = innerWidth;
  const compare = () => {
    if (innerWidth === width) return;
    width = innerWidth;
    change();
  };
  addEventListener("resize", compare);
  return () => removeEventListener("resize", compare);
}

/** A color of the design system as red, green, and blue, for what is drawn on a canvas. */
export function colorOf(token: string) {
  const color = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
}

/** The short glitch when a page opens: when, for how long, and how far. In milliseconds, and shares of the type size. */
export const opening = [
  { start: 420, length: 40, slip: 0.035 },
  { start: 540, length: 34, slip: -0.022 },
];
