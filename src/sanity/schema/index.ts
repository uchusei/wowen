import { post, project, redirect } from "./entries";
import { link } from "./link";
import { behindTheSeams, deepScrolling, home, looseThreads, settings } from "./pages";
import { picture, pictures } from "./picture";
import { seo } from "./seo";
import { longText, parts, shortText, visit } from "./text";

const pages = [home, behindTheSeams, deepScrolling, looseThreads, settings];

export const schemaTypes = [...pages, post, project, redirect, link, longText, parts, picture, pictures, seo, shortText, visit];

/** There is only one of each of these. */
export const singletons = pages.map(({ name }) => name);
