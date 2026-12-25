/** What a query tells about the text of a post: one entry for each paragraph, heading, quote, and group of pictures. */
export type TextShape = { kind: string | null; characters: number }[] | null;

/** The two layouts, in CSS pixels: a large screen, and a phone. Everything around the text is the same for every post. */
const layouts = {
  wide: { around: 1318, normal: [66, 36, 22], h2: [44, 40, 52], h3: [54, 32, 36], quote: [30, 80, 120], other: 700 },
  narrow: { around: 905, normal: [40, 28, 34], h2: [28, 32, 52], h3: [36, 28, 36], quote: [24, 35, 300], other: 320 },
} as const;

function height(shape: TextShape, layout: keyof typeof layouts) {
  const { around, other, ...text } = layouts[layout];
  return (shape ?? []).reduce<number>((sum, { kind, characters }) => {
    const style = kind === "blockquote" ? text.quote : kind === "h2" || kind === "h3" || kind === "normal" ? text[kind] : null;
    if (!style) return sum + other;
    const [perLine, line, margin] = style;
    return sum + Math.ceil(characters / perLine) * line + margin;
  }, around);
}

/** A CSS pixel is 1/96 inch. That makes scrolling a distance. */
export function distance(pixels: number) {
  const metres = (pixels / 96) * 0.0254;
  return metres < 1 ? `${Math.round(metres * 100)} cm` : `${metres.toFixed(1)} m`;
}

/** About how far it is to scroll to the bottom of a post, on a large screen and on a phone. */
export const depths = (shape: TextShape) => ({ wide: distance(height(shape, "wide")), narrow: distance(height(shape, "narrow")) });

export function readingTime(words: number) {
  return `${Math.max(1, Math.round(words / 230))} min read`;
}
