import { ActivityIcon } from "@sanity/icons/Activity";
import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { StringIcon } from "@sanity/icons/String";
import { UserIcon } from "@sanity/icons/User";
import { defineArrayMember, defineField, defineType } from "sanity";
import { groups, seoField } from "./seo";

const titleField = defineField({ name: "title", title: "Titel", type: "string", group: "content", validation: (rule) => rule.required() });

export const home = defineType({
  name: "home",
  title: "Startsidan",
  type: "document",
  icon: HomeIcon,
  groups,
  fields: [
    defineField({ name: "heading", title: "Rubrik", type: "text", rows: 3, group: "content", validation: (rule) => rule.required() }),
    defineField({ name: "text", title: "Text", description: "Står bredvid rubriken.", type: "shortText", group: "content" }),
    seoField,
  ],
  preview: { prepare: () => ({ title: "Startsidan" }) },
});

export const behindTheSeams = defineType({
  name: "behindTheSeams",
  title: "Behind the Seams",
  type: "document",
  icon: UserIcon,
  groups,
  fields: [
    titleField,
    defineField({
      name: "facts",
      title: "Korta fakta",
      description: "Står till vänster om texten.",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      group: "content",
    }),
    defineField({
      name: "opening",
      title: "Text bakom sömmen",
      description: "Det första som syns när sömmen går upp.",
      type: "longText",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "body", title: "Resten av sidan", type: "longText", group: "content" }),
    defineField({
      name: "ending",
      title: "Avslutning",
      description: "Den stora länken längst ner.",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "label", title: "Liten text", type: "string" }),
        defineField({ name: "text", title: "Stor text", type: "string" }),
        defineField({ name: "link", title: "Länk", type: "link" }),
      ],
    }),
    seoField,
  ],
});

const listFields = [
  titleField,
  defineField({ name: "intro", title: "Text bredvid titeln", type: "text", rows: 3, group: "content" }),
];

export const deepScrolling = defineType({
  name: "deepScrolling",
  title: "Deep Scrolling",
  type: "document",
  icon: StringIcon,
  groups,
  fields: [
    ...listFields,
    defineField({
      name: "ending",
      title: "Efter det sista inlägget",
      description: "Länken tillbaka till listan. Lämnas den tom står det Deep Scrolling.",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "label", title: "Liten text", type: "string" }),
        defineField({ name: "text", title: "Stor text", type: "string" }),
      ],
    }),
    seoField,
  ],
});

export const looseThreads = defineType({
  name: "looseThreads",
  title: "Loose Threads",
  type: "document",
  icon: ActivityIcon,
  groups,
  fields: [...listFields, seoField],
});

export const settings = defineType({
  name: "settings",
  title: "Inställningar",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "contactLinks",
      title: "Kontaktlänkar",
      description: "Den övre raden längst ner på varje sida.",
      type: "array",
      of: [
        defineArrayMember({
          name: "contactLink",
          title: "Kontaktlänk",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Etikett", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "url",
              title: "Adress",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["http", "https", "mailto", "tel"] }),
            }),
          ],
          preview: { select: { title: "label", subtitle: "text" } },
        }),
      ],
    }),
    defineField({
      name: "footerLinks",
      title: "Små länkar",
      description: "Raden under kontaktlänkarna.",
      type: "array",
      of: [
        defineArrayMember({
          name: "footerLink",
          title: "Länk",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Text", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "link", title: "Länk", type: "link", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "label" } },
        }),
      ],
    }),
    defineField({
      name: "description",
      title: "Beskrivning av wowen.se",
      description: "Används i sökresultat för sidor som saknar en egen beskrivning.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(180).warning("Över 160 tecken kortas ofta av i sökresultat"),
    }),
    defineField({
      name: "image",
      title: "Delningsbild",
      description: "Används för sidor som saknar en egen bild. Lämnas den tom används WOWEN-bilden.",
      type: "image",
      options: { hotspot: true },
    }),
  ],
  preview: { prepare: () => ({ title: "Inställningar" }) },
});
