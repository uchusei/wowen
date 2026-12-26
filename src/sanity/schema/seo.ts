import { SearchIcon } from "@sanity/icons/Search";
import { defineField, defineType } from "sanity";

export const groups = [
  { name: "content", title: "Innehåll", default: true },
  { name: "seo", title: "SEO", icon: SearchIcon },
];

export const seo = defineType({
  name: "seo",
  title: "SEO",
  description: "Så ser sidan ut i Google och när någon delar den. Du behöver inte fylla i något: tomma fält får innehåll från sidan.",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Titel i Google",
      description: "Står också i webbläsarens flik och när någon delar sidan. Visas exakt som du skriver den. Lämnar du fältet tomt blir det sidans titel och WOWEN®, till exempel Deep Scrolling – WOWEN®.",
      type: "string",
      validation: (rule) => rule.max(60).warning("Google kortar ofta av titlar som är längre än 60 tecken"),
    }),
    defineField({
      name: "description",
      title: "Beskrivning i Google",
      description: "En eller två meningar under titeln. Syns också när sidan delas. Lämnar du fältet tomt används text från sidan.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(160).warning("Google kortar ofta av beskrivningar som är längre än 160 tecken"),
    }),
    defineField({
      name: "image",
      title: "Bild när sidan delas",
      description: "Syns till exempel på LinkedIn. Beskärs till 1200 × 630. Lämnar du fältet tomt används sidans egen bild eller WOWEN-bilden.",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "isHidden",
      title: "Göm sidan för Google",
      description: "Sidan ligger kvar på wowen.se och alla kan läsa den, men den kommer inte upp när man söker.",
      type: "boolean",
      initialValue: false,
    }),
  ],
});

export const seoField = defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" });
