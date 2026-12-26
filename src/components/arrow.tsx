/** Marks a link that stands on its own. */
export const Arrow = () => <svg aria-hidden="true" viewBox="0 0 12 12"><path d="M3 9 9 3M4 3h5v5" /></svg>;

/** The arrow after the last word of a text. The word joiner keeps the two on the same line. */
export const ArrowAfter = () => <span className="arrow-after">{"\u2060"}<Arrow /></span>;
