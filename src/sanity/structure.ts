import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { ProjectsIcon } from "@sanity/icons/Projects";
import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S, context) => S.list()
  .title("Innehåll")
  .items([
    S.documentTypeListItem("post").title("Inlägg i Deep Scrolling"),
    // The order here is the order on the site.
    orderableDocumentListDeskItem({ type: "project", title: "Projekt i Loose Threads", icon: ProjectsIcon, S, context }),
    S.divider().title("Sidor"),
    S.listItem().singleton("home"),
    S.listItem().singleton("behindTheSeams"),
    S.listItem().singleton("deepScrolling"),
    S.listItem().singleton("looseThreads"),
    S.divider().title("Hela sajten"),
    S.listItem().singleton("settings"),
    S.documentTypeListItem("redirect").title("Omdirigeringar"),
  ]);
