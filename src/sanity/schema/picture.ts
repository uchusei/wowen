import { ImageIcon } from "@sanity/icons/Image";
import { ImagesIcon } from "@sanity/icons/Images";
import { defineArrayMember, defineField, defineType } from "sanity";

/** A picture is always shown as it was uploaded. Give it the WOWEN image style on brand.wowen.se/imagery first. */
export const picture = defineType({
  name: "picture",
  title: "Bild",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Vad bilden föreställer",
      description: "Läses upp för den som inte ser bilden, och används av sökmotorer.",
      type: "string",
      validation: (rule) => rule.custom((alt, { parent }) => !(parent as { asset?: unknown } | undefined)?.asset || Boolean(alt?.trim())
        || "Beskriv bilden med några ord"),
    }),
  ],
});

export const pictures = defineType({
  name: "pictures",
  title: "Bilder",
  type: "object",
  icon: ImagesIcon,
  fields: [
    defineField({
      name: "items",
      title: "Bilder",
      description: "En bild tar hela bredden i sina egna proportioner. Två bilder blir kvadrater bredvid varandra, tre blir stående.",
      type: "array",
      of: [defineArrayMember({ type: "picture" })],
      options: { layout: "grid" },
      validation: (rule) => rule.required().min(1).max(3),
    }),
  ],
  preview: {
    select: { alt: "items.0.alt", first: "items.0", second: "items.1", third: "items.2" },
    prepare: ({ alt, first, second, third }) => ({
      title: alt || "Bilder",
      subtitle: ["1 bild", "2 bilder", "3 bilder"][[second, third].filter(Boolean).length],
      media: first,
    }),
  },
});
