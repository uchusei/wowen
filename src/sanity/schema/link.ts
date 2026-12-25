import { LinkIcon } from "@sanity/icons/Link";
import { defineField, defineType } from "sanity";

/** What a link in Sanity can lead to on the site itself. */
export const linkable = ["home", "behindTheSeams", "deepScrolling", "looseThreads", "post", "project"].map((type) => ({ type }));

type Link = { internal?: unknown; url?: string } | undefined;

/** Used in running text, in the footer, on facts, and as a large link on a page. */
export const link = defineType({
  name: "link",
  title: "Länk",
  type: "object",
  icon: LinkIcon,
  validation: (rule) => rule.custom((value: Link) => Boolean(value?.internal) !== Boolean(value?.url)
    || "Fyll i ett av fälten: en sida på wowen.se eller en annan adress"),
  fields: [
    defineField({
      name: "internal",
      title: "Till en sida på wowen.se",
      description: "Välj sidan i listan. Ska länken gå någon annanstans? Lämna fältet tomt, eller ta bort valet, och skriv adressen i nästa fält.",
      type: "reference",
      to: linkable,
      options: { disableNew: true },
      hidden: ({ parent }) => Boolean(parent?.url) && !parent?.internal,
    }),
    defineField({
      name: "url",
      title: "Till en annan webbplats eller en mejladress",
      description: "Klistra in hela adressen, till exempel https://example.com. För mejl skriver du mailto: före adressen, till exempel mailto:namn@example.com. Ska länken gå till en sida på wowen.se i stället? Töm fältet, så kommer listan med sidor fram.",
      type: "url",
      hidden: ({ parent }) => Boolean(parent?.internal) && !parent?.url,
      validation: (rule) => rule.uri({ scheme: ["http", "https", "mailto", "tel"] }),
    }),
  ],
});
