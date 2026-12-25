import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { TransferIcon } from "@sanity/icons/Transfer";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType } from "sanity";
import { groups, seoField } from "./seo";

const slugField = (folder: string) => defineField({
  name: "slug",
  title: "Adress",
  description: `Det som står efter wowen.se/${folder}/. Tryck på Generera.`,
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
    slugField("deep-scrolling"),
    defineField({
      name: "publishedAt",
      title: "Datum",
      type: "date",
      group: "content",
      initialValue: () => new Date().toLocaleDateString("sv-SE"),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Kort text",
      description: "Visas under bilden i listan. Lämnas den tom visas början av inlägget.",
      type: "text",
      rows: 3,
      group: "content",
    }),
    defineField({ name: "picture", title: "Bild", description: "1920 × 1080 passar bäst.", type: "picture", group: "content", validation: (rule) => rule.required().assetRequired() }),
    defineField({ name: "body", title: "Text", type: "longText", group: "content", validation: (rule) => rule.required() }),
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
    slugField("loose-threads"),
    defineField({ name: "line", title: "En mening om projektet", type: "text", rows: 2, group: "content" }),
    defineField({ name: "picture", title: "Bild", description: "1920 × 1080 passar bäst.", type: "picture", group: "content" }),
    defineField({
      name: "facts",
      title: "Fakta",
      description: "Står till vänster om texten. Till exempel Type, Year, Status, Role, Built with.",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          name: "fact",
          title: "Fakta",
          type: "object",
          fields: [
            defineField({ name: "label", title: "Etikett", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "url", title: "Länk", type: "url", validation: (rule) => rule.uri({ scheme: ["http", "https"] }) }),
          ],
          preview: { select: { title: "label", subtitle: "text" } },
        }),
      ],
    }),
    defineField({ name: "body", title: "Text", type: "longText", group: "content" }),
    seoField,
  ],
  preview: { select: { title: "name", subtitle: "line", media: "picture" } },
});

const isPath = (value: string | undefined) => (value?.startsWith("/") && !value.startsWith("//")) || "Börja med /";

export const redirect = defineType({
  name: "redirect",
  title: "Omdirigering",
  type: "document",
  icon: TransferIcon,
  fields: [
    defineField({
      name: "source",
      title: "Gammal adress",
      description: "Det som står efter wowen.se, till exempel /gammal-sida. Fungerar för adresser där det inte finns någon sida längre.",
      type: "string",
      validation: (rule) => rule.required().custom(isPath),
    }),
    defineField({
      name: "destination",
      title: "Ny adress",
      description: "Till exempel /deep-scrolling eller https://example.com",
      type: "string",
      validation: (rule) => rule.required().custom((value) => /^https?:\/\//.test(value ?? "") || isPath(value)),
    }),
    defineField({
      name: "isPermanent",
      title: "Permanent",
      description: "Sökmotorer flyttar över den gamla adressens värde till den nya.",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: { select: { title: "source", subtitle: "destination" } },
});
