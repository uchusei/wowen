import { clamp, ease, isCalm, onNewWidth, onScroll } from "./motion";

type Stitch = { x: number; holds: number; upper: number; lower: number; curl: number; bow: number };

/** Each stitch gets its own length of life, so that they give way in no order. */
function sew(width: number): Stitch[] {
  const count = Math.round(width / clamp(width / 40, 22, 34));
  return Array.from({ length: count }, (_, index) => ({
    x: ((index + 0.5) / count) * width,
    holds: 0.12 + Math.random() * 0.6,
    upper: 5 + Math.random() * 13,
    lower: 6 + Math.random() * 20,
    curl: (Math.random() - 0.5) * 12,
    bow: (Math.random() - 0.5) * 16,
  }));
}

type Parts = { seam: HTMLElement; stage: HTMLElement; behind: HTMLElement; title: HTMLElement; thread: SVGPathElement };

/**
 * Sews a page together through the middle of its title. On the way down the stitches are drawn out and give way, one by
 * one, and the page behind comes forward. Every time from the top, they give way in a new order. Returns what stops it.
 */
export function sewSeam({ seam, stage, behind, title, thread }: Parts) {
  // For less motion, the styles show the title and the page one after the other.
  if (isCalm()) return () => {};
  let stitches: Stitch[] = [];
  /** Where the seam runs, and how far each half has to go, in CSS pixels. */
  let line = 0;
  let upward = 0;
  let downward = 0;
  let sewn = 0;
  let lastY = 0;
  let frame = 0;

  const measure = () => {
    stage.style.setProperty("--up", "0px");
    const box = title.getBoundingClientRect();
    const height = innerHeight;
    line = Math.round(box.top - stage.getBoundingClientRect().top + box.height * 0.53);
    upward = Math.max(0, line - parseFloat(getComputedStyle(title).fontSize) * 0.5 - Math.min(128, height * 0.17));
    downward = height - line + 24;
    stage.style.setProperty("--line", `${line}px`);
    stage.style.setProperty("--behind-top", `${line - upward}px`);
    stitches = sew(stage.clientWidth);
  };

  const drawStitches = (share: number, up: number, down: number) => {
    const reach = Math.max(4, stage.clientWidth * 0.004);
    const top = line - up - 6;
    const bottom = line + down + 6;
    const paths = stitches.map(({ bow, curl, holds, lower, upper, x }, index) => {
      if ((index + 1) / stitches.length > sewn) return "";
      const slack = clamp((share - holds) / 0.05);
      if (slack === 0) return `M${x + reach} ${top}Q${x + bow * Math.min(1, share * 6)} ${(top + bottom) / 2} ${x - reach} ${bottom}`;
      // Given way: a loose end is left on each side.
      const length = (bottom - top) / 2;
      const above = length + (upper - length) * ease(slack);
      const below = length + (lower - length) * ease(slack);
      return `M${x + reach} ${top}q${curl * slack} ${above * 0.5} ${curl * 0.4 * slack - reach} ${above}`
        + `M${x - reach} ${bottom}q${curl * slack} ${-below * 0.35} ${-curl * slack + reach} ${-below * (1 - 0.45 * slack)}`;
    });
    thread.setAttribute("d", paths.join(""));
  };

  const way = () => (seam.offsetHeight - stage.offsetHeight) * 0.9;

  const draw = () => {
    const y = scrollY;
    if (y <= 0 && lastY > 0) stitches = sew(stage.clientWidth);
    lastY = y;
    const share = clamp(y / way());
    const up = ease(share) * upward;
    const down = ease(share) * downward;
    stage.style.setProperty("--up", `${-up}px`);
    stage.style.setProperty("--down", `${down}px`);
    stage.classList.toggle("is-open", share === 1);
    drawStitches(share, up, down);
  };

  // A link behind the seam opens it when it is reached with the keyboard.
  const open = () => { if (scrollY < way()) scrollTo({ top: way() }); };

  const stops: (() => void)[] = [];
  let isStopped = false;
  void document.fonts.ready.then(() => {
    if (isStopped) return;
    measure();
    stops.push(onScroll(draw), onNewWidth(() => { measure(); draw(); }));
    behind.addEventListener("focusin", open);
    // The page is sewn together when it opens.
    const start = performance.now() + 250;
    const run = (time: number) => {
      sewn = clamp((time - start) / 800);
      draw();
      if (sewn < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
  });
  return () => {
    isStopped = true;
    stops.forEach((stop) => stop());
    behind.removeEventListener("focusin", open);
    cancelAnimationFrame(frame);
  };
}
