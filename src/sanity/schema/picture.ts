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
      title: "Beskriv bilden",
      description: "Skriv vad man ser, på engelska. Texten syns inte på sidan. Den läses upp för den som inte kan se bilden, och Google använder den.",
      type: "string",
      validation: (rule) => rule.custom((alt, { parent }) => !(parent as { asset?: unknown } | undefined)?.asset || Boolean(alt?.trim())
        || "Skriv några ord om vad man ser på bilden"),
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
      description: "Lägg till en, två eller tre. En bild fyller hela bredden och beskärs inte. Två bilder hamnar bredvid varandra som kvadrater. Tre bilder hamnar bredvid varandra i stående format.",
      type: "array",
      of: [defineArrayMember({ type: "picture" })],
      options: { layout: "grid" },
      validation: (rule) => rule.required().min(1).max(3).error("Lägg till en, två eller tre bilder"),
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
