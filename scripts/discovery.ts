export const catalogPath = "/.well-known/api-catalog";
export const catalogType = "application/linkset+json";
export const catalogLink = `<${catalogPath}>; rel="api-catalog"; type="${catalogType}"`;

export const homepageLinks = [
  catalogLink,
  '</openapi.json>; rel="service-desc"; type="application/json"',
  '</api.md>; rel="service-doc"; type="text/markdown"',
  '</llms.txt>; rel="describedby"; type="text/plain"',
].join(", ");
