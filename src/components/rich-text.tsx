import { PortableText, type PortableTextComponents } from "next-sanity";
import type { ReactNode } from "react";
import type { BehindTheSeamsQueryResult, HomeQueryResult } from "@/sanity/types";
import { Arrow } from "./arrow";
import { Lit } from "./lit";
import { Picture } from "./picture";
import { SiteLink } from "./site-link";
import { splitWords } from "./split-words";

type LongText = NonNullable<NonNullable<BehindTheSeamsQueryResult>["body"]>;
type ShortText = NonNullable<NonNullable<HomeQueryResult>["text"]>;
type Block<Type> = Extract<LongText[number], { _type: Type }>;

const marks: PortableTextComponents["marks"] = {
  link: ({ value, children }) => (value?.href ? <SiteLink className="text-link" href={value.href}>{children}</SiteLink> : children),
};

/** Paragraphs with links and emphasis, in whatever element the page gives them. */
export function ShortText({ value, as: Tag = "p", className }: { value: ShortText | null | undefined; as?: "p" | "dd"; className?: string }) {
  if (!value) return null;
  return <PortableText value={value} components={{ marks, block: { normal: ({ children }) => <Tag className={className}>{children}</Tag> } }} />;
}

function Pictures({ items }: Pick<Block<"pictures">, "items">) {
  if (!items?.length) return null;
  const [shape, ratio, width] = ([
    ["", undefined, "100vw"],
    [" is-square", [1, 1], "50vw"],
    [" is-tall", [4, 5], "33vw"],
  ] as const)[items.length - 1] ?? [];
  return (
    <div className="pictures">
      {items.map((picture) => (
        <span key={picture._key} className={`picture${shape}`}>
          <Picture picture={picture} ratio={ratio && [...ratio]} sizes={width ?? "100vw"} />
        </span>
      ))}
    </div>
  );
}

const Parts = ({ items }: Pick<Block<"parts">, "items">) => (
  <dl className="parts">
    {items?.map(({ _key, term, text }) => (
      <div key={_key}>
        <dt className="large">{term}</dt>
        <ShortText as="dd" className="text-copy-20" value={text} />
      </div>
    ))}
  </dl>
);

const Visit = ({ label, link }: Pick<Block<"visit">, "label" | "link">) => link?.href && (
  <p className="visit"><SiteLink className="out large" href={link.href}>{label}{link.href.startsWith("/") || <Arrow />}</SiteLink></p>
);

type RichTextProps = {
  value: LongText | null | undefined;
  /** Whether the first paragraph is the lead of the page. */
  hasLead?: boolean;
};

/** The text of a page, a post, or a project. The parts of it stand directly in the grid of `.body`. */
export function RichText({ value, hasLead = false }: RichTextProps): ReactNode {
  if (!value) return null;
  const lead = hasLead && value.find((block) => block._type === "block" && block.style === "normal" && !block.listItem)?._key;
  const components: PortableTextComponents = {
    marks,
    block: {
      normal: ({ value: { _key }, children }) => <p className={_key === lead ? "lead text-copy-24" : "text-copy-20"}>{children}</p>,
      h2: ({ children }) => <h2 className="text-heading-32">{children}</h2>,
      h3: ({ children }) => <h3 className="text-heading-24">{children}</h3>,
      blockquote: ({ children }) => <Lit as="blockquote">{splitWords(children)}</Lit>,
    },
    list: {
      bullet: ({ children }) => <ul className="text-copy-20">{children}</ul>,
      number: ({ children }) => <ol className="text-copy-20">{children}</ol>,
    },
    types: {
      pictures: ({ value: { items } }) => <Pictures items={items} />,
      parts: ({ value: { items } }) => <Parts items={items} />,
      visit: ({ value: { label, link } }) => <Visit label={label} link={link} />,
    },
  };
  return <PortableText value={value} components={components} />;
}
