import { homepageLinks } from "../scripts/discovery.ts";

export async function onRequest({ next }) {
  const page = await next();
  const response = new Response(page.body, page);
  response.headers.append("Link", homepageLinks);
  return response;
}
