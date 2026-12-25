import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/sanity/lib/client";

const token = process.env.SANITY_API_READ_TOKEN;

/** Called by the Studio. It checks that whoever asks is signed in there. */
export const GET = token
  ? defineEnableDraftMode({ client: client.withConfig({ token }) }).GET
  : () => new Response("SANITY_API_READ_TOKEN is missing", { status: 503 });
