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
    || "Välj antingen en sida på wowen.se eller en adress"),
  fields: [
    defineField({
      name: "internal",
      title: "Sida på wowen.se",
      description: "Länken följer med om sidan får en ny adress.",
      type: "reference",
      to: linkable,
    }),
    defineField({
      name: "url",
      title: "Adress utanför wowen.se",
      description: "Till exempel https://example.com eller mailto:namn@example.com",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https", "mailto", "tel"] }),
    }),
  ],
});
