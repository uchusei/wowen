import { LinkIcon } from "@sanity/icons/Link";
import { StackCompactIcon } from "@sanity/icons/StackCompact";
import { defineArrayMember, defineField, defineType, type BlockDefinition } from "sanity";

const marks: BlockDefinition["marks"] = {
  decorators: [
    { title: "Fet", value: "strong" },
    { title: "Kursiv", value: "em" },
  ],
  annotations: [{ name: "link", type: "link" }],
};

/** Paragraphs with links, for short texts. */
export const shortText = defineType({
  name: "shortText",
  title: "Text",
  type: "array",
  of: [defineArrayMember({ type: "block", styles: [{ title: "Stycke", value: "normal" }], lists: [], marks })],
});

/** The text of a page, a post, or a project. The site decides what it looks like. */
export const longText = defineType({
  name: "longText",
  title: "Text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Stycke", value: "normal" },
        { title: "Rubrik", value: "h2" },
        { title: "Underrubrik", value: "h3" },
        { title: "Citat", value: "blockquote" },
      ],
      lists: [
        { title: "Punktlista", value: "bullet" },
        { title: "Numrerad lista", value: "number" },
      ],
      marks,
    }),
    defineArrayMember({ type: "pictures" }),
    defineArrayMember({ type: "parts" }),
    defineArrayMember({ type: "visit" }),
  ],
});

/** Large words or years to the left, and what they mean to the right. */
export const parts = defineType({
  name: "parts",
  title: "Rader med stora ord",
  type: "object",
  icon: StackCompactIcon,
  fields: [
    defineField({
      name: "items",
      title: "Rader",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "part",
          title: "Rad",
          type: "object",
          fields: [
            defineField({ name: "term", title: "Stort ord eller år", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", type: "shortText", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "term", subtitle: "text" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { first: "items.0.term", items: "items" },
    prepare: ({ first, items }) => ({ title: first ? `${first} …` : "Rader", subtitle: `${items?.length ?? 0} rader` }),
  },
});

export const visit = defineType({
  name: "visit",
  title: "Stor länk",
  type: "object",
  icon: LinkIcon,
  fields: [
    defineField({ name: "label", title: "Text", description: "Till exempel: Visit example.com", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "link", title: "Länk", type: "link", validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "label", subtitle: "link.url" } },
});
