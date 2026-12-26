import { defineQuery } from "next-sanity";

/** Turns a link from the Studio into an address. A page keeps its links when its address changes. */
const href = /* groq */ `
  "href": coalesce(url, internal->{
    "path": select(
      _type == "home" => "/",
      _type == "behindTheSeams" => "/behind-the-seams",
      _type == "deepScrolling" => "/deep-scrolling",
      _type == "looseThreads" => "/loose-threads",
      _type == "post" => "/deep-scrolling/" + slug.current,
      _type == "project" => "/loose-threads/" + slug.current
    )
  }.path)
`;

const shortText = /* groq */ `{ ..., markDefs[]{ ..., ${href} } }`;

/** A picture, and the address of its video if it has one. */
const picture = /* groq */ `{ ..., "videoUrl": video.asset->url }`;

const longText = /* groq */ `{
  ...,
  _type == "block" => { ..., markDefs[]{ ..., ${href} } },
  _type == "pictures" => { ..., items[]${picture} },
  _type == "visit" => { ..., link{ ${href} } },
  _type == "parts" => { ..., items[]{ ..., text[]${shortText} } }
}`;

/** What is needed to tell how long a text is, without sending the text itself. */
const length = /* groq */ `
  "words": count(string::split(pt::text(body), " ")),
  "shape": body[]{ "kind": coalesce(style, _type), "characters": length(coalesce(pt::text(@), "")) }
`;

/** The first paragraph stands in for a short text that is left empty. */
const summary = /* groq */ `"summary": coalesce(excerpt, pt::text(body[_type == "block" && style == "normal"][0]))`;

export const settingsQuery = defineQuery(`*[_type == "settings" && _id == "settings"][0]{
  contactLinks[]{ _key, label, text, url },
  footerLinks[]{ _key, label, link{ ${href} } },
  description,
  image
}`);

export const homeQuery = defineQuery(`*[_type == "home" && _id == "home"][0]{
  _updatedAt, heading, text[]${shortText}, seo
}`);

export const behindTheSeamsQuery = defineQuery(`*[_type == "behindTheSeams" && _id == "behindTheSeams"][0]{
  _createdAt, _updatedAt, title, facts, opening[]${longText}, body[]${longText}, ending{ label, text, link{ ${href} } }, seo
}`);

export const deepScrollingQuery = defineQuery(`*[_type == "deepScrolling" && _id == "deepScrolling"][0]{
  _updatedAt, title, intro, ending, seo
}`);

export const looseThreadsQuery = defineQuery(`*[_type == "looseThreads" && _id == "looseThreads"][0]{
  _updatedAt, title, intro, seo
}`);

export const postsQuery = defineQuery(`*[_type == "post" && defined(slug.current)] | order(publishedAt desc, _createdAt desc){
  _id, _updatedAt, title, "slug": slug.current, publishedAt, picture, ${summary}, ${length}, "isHidden": seo.isHidden
}`);

export const postQuery = defineQuery(`*[_type == "post" && slug.current == $slug][0]{
  _id, _updatedAt, title, "slug": slug.current, publishedAt, picture${picture}, ${summary}, ${length}, body[]${longText}, seo
}`);

export const projectsQuery = defineQuery(`*[_type == "project" && defined(slug.current)] | order(orderRank asc){
  _id, _updatedAt, name, "slug": slug.current, line, "isHidden": seo.isHidden
}`);

export const projectQuery = defineQuery(`*[_type == "project" && slug.current == $slug][0]{
  _id, _createdAt, _updatedAt, name, "slug": slug.current, line, picture${picture}, facts[]{ _key, label, text, url }, body[]${longText}, seo
}`);

export const redirectQuery = defineQuery(`*[_type == "redirect" && source in [$path, $path + "/"]][0]{ destination, isPermanent }`);
