import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { TransferIcon } from "@sanity/icons/Transfer";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";
import { groups, seoField } from "./seo";

const slugField = (folder: string, from: string) => defineField({
  name: "slug",
  title: "Adress",
  description: `Tryck på Generera. Då blir det wowen.se/${folder}/ följt av ${from}.`,
  type: "slug",
  options: { source: (document) => String(document.title ?? document.name ?? ""), maxLength: 80 },
  group: "content",
  validation: (rule) => rule.required(),
});

export const post = defineType({
  name: "post",
  title: "Inlägg",
  type: "document",
  icon: DocumentTextIcon,
  groups,
  orderings: [{ name: "newest", title: "Nyast först", by: [{ field: "publishedAt", direction: "desc" }] }],
  fields: [
    defineField({ name: "title", title: "Titel", type: "string", group: "content", validation: (rule) => rule.required() }),
    slugField("deep-scrolling", "titeln"),
    defineField({
      name: "publishedAt",
      title: "Datum",
      description: "Syns vid inlägget. Det nyaste står först i listan. Inlägget syns på sajten när du trycker på Publicera, oavsett datum.",
      type: "date",
      group: "content",
      initialValue: () => new Date().toLocaleDateString("sv-SE"),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Kort text i listan",
      description: "Står under bilden i listan med alla inlägg. Lämnar du fältet tomt visas början av inlägget.",
      type: "text",
      rows: 3,
      group: "content",
    }),
    defineField({ name: "picture", title: "Bild", description: "Den stora bilden högst upp i inlägget. Den syns också i listan. 1920 × 1080 passar bäst.", type: "picture", group: "content", validation: (rule) => rule.required().assetRequired() }),
    defineField({ name: "body", title: "Text", description: "Hela inlägget. Första stycket blir automatiskt lite större. I raden ovanför texten kan du också lägga till bilder, stora ord med text eller en stor länk.", type: "longText", group: "content", validation: (rule) => rule.required() }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "picture" } },
});

export const project = defineType({
  name: "project",
  title: "Projekt",
  type: "document",
  icon: ProjectsIcon,
  groups,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "project" }),
    defineField({ name: "name", title: "Namn", type: "string", group: "content", validation: (rule) => rule.required() }),
    slugField("loose-threads", "namnet"),
    defineField({ name: "line", title: "En mening om projektet", description: "Står vid namnet i listan och högst upp på projektets sida.", type: "text", rows: 2, group: "content" }),
    defineField({ name: "picture", title: "Bild", description: "Den stora bilden högst upp på projektets sida. Den syns inte i listan. 1920 × 1080 passar bäst.", type: "picture", group: "content" }),
    defineField({
      name: "facts",
      title: "Fakta om projektet",
      description: "Små rader till vänster om texten, till exempel Year och 2026, eller Role och Developer.",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          name: "fact",
          title: "Rad",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Vad raden handlar om", description: "Till exempel Year.", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", description: "Till exempel 2026.", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "url", title: "Länk", description: "Fyll bara i om man ska kunna klicka på texten. Hela adressen, till exempel https://example.com.", type: "url", validation: (rule) => rule.uri({ scheme: ["http", "https"] }) }),
          ],
          preview: { select: { title: "label", subtitle: "text" } },
        }),
      ],
    }),
    defineField({ name: "body", title: "Text", description: "Allt om projektet. Första stycket blir automatiskt lite större. I raden ovanför texten kan du också lägga till bilder, stora ord med text eller en stor länk.", type: "longText", group: "content" }),
    seoField,
  ],
  preview: { select: { title: "name", subtitle: "line", media: "picture" } },
});

const isPath = (value: string | undefined) => (value?.startsWith("/") && !value.startsWith("//")) || "Adressen måste börja med /";

export const redirect = defineType({
  name: "redirect",
  title: "Omdirigering",
  type: "document",
  icon: TransferIcon,
  fields: [
    defineField({
      name: "source",
      title: "Gammal adress",
      description: "Adressen som inte finns längre. Skriv bara det som står efter wowen.se, till exempel /gammal-sida.",
      type: "string",
      validation: (rule) => rule.required().custom(isPath),
    }),
    defineField({
      name: "destination",
      title: "Ny adress",
      description: "Dit besökaren ska komma i stället. Till exempel /deep-scrolling, eller en hel adress som https://example.com.",
      type: "string",
      validation: (rule) => rule.required().custom((value) => /^https?:\/\//.test(value ?? "") || isPath(value)),
    }),
    defineField({
      name: "isPermanent",
      title: "Flytten är för alltid",
      description: "Låt den vara på om den gamla adressen aldrig ska användas igen. Då byter Google till den nya. Stäng av om det bara är tillfälligt.",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: { select: { title: "source", subtitle: "destination" } },
});
