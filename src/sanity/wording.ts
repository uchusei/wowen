import { defineLocaleResourceBundle } from "sanity/i18n";
import { schemaTypes } from "./schema";

/** Swedish needs the right form of "ny" for each kind of document, which the translation of the Studio does not know. */
const newNames: Record<string, string> = { post: "Nytt inlägg", project: "Nytt projekt", redirect: "Ny omdirigering" };

const names = Object.fromEntries(schemaTypes
  .filter(({ type }) => type === "document")
  .map(({ name, title = name }) => [`new-name.${title}`, newNames[name] ?? title]));

const newName = "$t(new-name.{{schemaType}})";

export const wording = [
  defineLocaleResourceBundle({
    locale: "sv-SE",
    namespace: "studio",
    resources: {
      ...names,
      "inputs.array.action.add-item": "Lägg till",
      "inputs.array.action.add-item-select-type": "Lägg till …",
      "inputs.array.no-items-label": "Tomt",
      "inputs.portable-text.empty-placeholder": "Skriv här",
      "inputs.portable-text.style.none": "Textstil",
    },
  }),
  defineLocaleResourceBundle({
    locale: "sv-SE",
    namespace: "structure",
    resources: {
      ...names,
      "browser-document-title.new-document": newName,
      "panes.document-header-title.new.text": newName,
      "document.singleton.label": "Finns bara en",
      "document.singleton.details": "Den här sidan finns bara i ett exemplar. Du kan ändra den, men inte skapa fler.",
    },
  }),
  defineLocaleResourceBundle({
    locale: "sv-SE",
    namespace: "presentation",
    resources: { "locations-banner.locations-count_one": "Syns på en sida", "locations-banner.locations-count_other": "Syns på {{count}} sidor" },
  }),
];
