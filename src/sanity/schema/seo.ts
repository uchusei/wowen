import { SearchIcon } from "@sanity/icons/Search";
import { defineField, defineType } from "sanity";

export const groups = [
  { name: "content", title: "Innehåll", default: true },
  { name: "seo", title: "Sök och delning", icon: SearchIcon },
];

export const seo = defineType({
  name: "seo",
  title: "Sök och delning",
  description: "Allt är frivilligt. Det som lämnas tomt hämtas från sidan själv.",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Titel",
      description: "Visas i sökresultat och i webbläsarens flik, följt av WOWEN®.",
      type: "string",
      validation: (rule) => rule.max(60).warning("Över 60 tecken kortas ofta av i sökresultat"),
    }),
    defineField({
      name: "description",
      title: "Beskrivning",
      description: "En eller två meningar som visas i sökresultat och när sidan delas.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(160).warning("Över 160 tecken kortas ofta av i sökresultat"),
    }),
    defineField({
      name: "image",
      title: "Delningsbild",
      description: "Visas när sidan delas, i 1200 × 630.",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "isHidden",
      title: "Dölj för sökmotorer",
      description: "Sidan finns kvar för den som har adressen.",
      type: "boolean",
      initialValue: false,
    }),
  ],
});

export const seoField = defineField({ name: "seo", title: "Sök och delning", type: "seo", group: "seo" });
