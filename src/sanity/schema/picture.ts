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
  validation: (rule) => rule.custom((value: { asset?: unknown; video?: { asset?: unknown } } | undefined) => !value?.video?.asset || Boolean(value.asset)
    || "Lägg till en bild också. Den visas medan videon laddar"),
  fields: [
    defineField({
      name: "alt",
      title: "Beskriv bilden",
      description: "Skriv vad man ser, på engelska. Texten syns inte på sidan. Den läses upp för den som inte kan se bilden, och Google använder den.",
      type: "string",
      validation: (rule) => rule.custom((alt, { parent }) => !(parent as { asset?: unknown } | undefined)?.asset || Boolean(alt?.trim())
        || "Skriv några ord om vad man ser på bilden"),
    }),
    defineField({
      name: "video",
      title: "Video",
      description: "Fyll bara i om bilden ska röra sig. Ladda upp en MP4 (H.264) i samma format som bilden, helst under 5 MB. Den spelas utan ljud och börjar om när den är slut. Bilden ovanför visas tills videon har laddat, i listor och när sidan delas, så använd gärna första bildrutan. Använd inte gif: stora gif-filer står still på sajten.",
      type: "file",
      options: { accept: "video/mp4" },
    }),
  ],
});

export const pictures = defineType({
  name: "pictures",
  title: "Bilder och video",
  type: "object",
  icon: ImagesIcon,
  fields: [
    defineField({
      name: "items",
      title: "Bilder",
      description: "Lägg till en, två eller tre. En bild fyller hela bredden och beskärs inte. Två bilder hamnar bredvid varandra som kvadrater. Tre bilder hamnar bredvid varandra i stående format. Ska någon av dem röra sig lägger du till en video på den bilden.",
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
