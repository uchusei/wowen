import { depths, readingTime, type TextShape } from "@/lib/length";

const formatDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

type PostMetaProps = { post: { publishedAt: string | null; words: number | null; shape: TextShape } };

/** When a post was written, how long it takes to read, and how far it is to the bottom of it. */
export function PostMeta({ post: { publishedAt, words, shape } }: PostMetaProps) {
  const { wide, narrow } = depths(shape);
  return (
    <>
      {publishedAt && <time dateTime={publishedAt}>{formatDate.format(new Date(publishedAt))}</time>}
      <span>{readingTime(words ?? 0)}</span>
      <span><span className="only-wide">{wide}</span><span className="only-narrow">{narrow}</span> deep</span>
    </>
  );
}
