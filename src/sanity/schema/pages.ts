import { ActivityIcon } from "@sanity/icons/Activity";
import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { StringIcon } from "@sanity/icons/String";
import { UserIcon } from "@sanity/icons/User";
import { defineArrayMember, defineField, defineType } from "sanity";
import { groups, seoField } from "./seo";

const titleField = defineField({ name: "title", title: "Titel", description: "Den stora titeln högst upp på sidan.", type: "string", group: "content", validation: (rule) => rule.required() });

export const home = defineType({
  name: "home",
  title: "Startsidan",
  type: "document",
  icon: HomeIcon,
  groups,
  fields: [
    defineField({ name: "heading", title: "Stor text", description: "Den stora texten på startsidan.", type: "text", rows: 3, group: "content", validation: (rule) => rule.required() }),
    defineField({ name: "text", title: "Liten text", description: "Står bredvid den stora texten.", type: "shortText", group: "content" }),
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
      title: "Små ord till vänster",
      description: "Står till vänster om texten, ett under det andra. Till exempel Product Lead, Developer och Stockholm.",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      group: "content",
    }),
    defineField({
      name: "opening",
      title: "Början av texten",
      description: "Det man ser först, när titeln delar sig och sömmen öppnas.",
      type: "longText",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "body", title: "Resten av texten", description: "Fortsätter direkt efter början.", type: "longText", group: "content" }),
    defineField({
      name: "ending",
      title: "Stor länk längst ner",
      description: "Den sista raden på sidan. Nu står det Stitch and bitch.",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "label", title: "Liten text ovanför", type: "string" }),
        defineField({ name: "text", title: "Stor text", description: "Det man klickar på.", type: "string" }),
        defineField({ name: "link", title: "Vart går länken?", type: "link" }),
      ],
    }),
    seoField,
  ],
});

const listFields = [
  titleField,
  defineField({ name: "intro", title: "Text bredvid titeln", description: "Kort presentation av sidan. Den används också i Google om du inte skriver något annat under SEO.", type: "text", rows: 3, group: "content" }),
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
      title: "Länk efter det äldsta inlägget",
      description: "Under varje inlägg finns en stor länk till nästa. Efter det äldsta finns inget mer att läsa, så där går länken tillbaka till Deep Scrolling. Här bestämmer du vad det ska stå. Lämnar du fälten tomma står det Deep Scrolling.",
      type: "object",
      group: "content",
      fields: [
        defineField({ name: "label", title: "Liten text ovanför", type: "string" }),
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
  title: "Sidfot och SEO",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "contactLinks",
      title: "Kontaktlänkar",
      description: "Den övre raden i sidfoten, längst ner på varje sida: mejl, LinkedIn och GitHub.",
      type: "array",
      of: [
        defineArrayMember({
          name: "contactLink",
          title: "Kontaktlänk",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Liten text ovanför", description: "Till exempel LinkedIn.", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Texten man klickar på", description: "Till exempel Emma Hager.", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "url",
              title: "Vart går länken?",
              description: "Hela adressen, till exempel https://example.com. För mejl skriver du mailto: före adressen.",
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
      title: "Länkar till sidorna",
      description: "Den nedre raden i sidfoten: Behind the Seams, Deep Scrolling, Loose Threads och WOWEN Brand Guidelines.",
      type: "array",
      of: [
        defineArrayMember({
          name: "footerLink",
          title: "Länk",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Texten man klickar på", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "link", title: "Vart går länken?", type: "link", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "label" } },
        }),
      ],
    }),
    defineField({
      name: "description",
      title: "Beskrivning av wowen.se i Google",
      description: "Används för startsidan, och för sidor där det inte finns någon annan text att visa.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(180).warning("Google kortar ofta av beskrivningar som är längre än 160 tecken"),
    }),
    defineField({
      name: "image",
      title: "Bild när wowen.se delas",
      description: "Används för sidor som inte har någon egen bild. Lämnar du fältet tomt används WOWEN-bilden.",
      type: "image",
      options: { hotspot: true },
    }),
  ],
  preview: { prepare: () => ({ title: "Sidfot och SEO" }) },
});
