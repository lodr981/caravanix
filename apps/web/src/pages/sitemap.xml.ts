// Sitemapa: veřejné stránky z pages/cs a všechny lekce. Bez nastavené adresy webu (SITE_URL) je prázdná.
// Zkušební provoz má noindex a robots Disallow (docs/NASAZENI.md); sitemapu odkaz v robots.txt dostane až po spuštění.
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

const VYNECHAT = ["styleguide", "schema-r1"];

export const GET: APIRoute = async ({ site }) => {
  const cesty = Object.keys(import.meta.glob("./cs/*.astro"))
    .map((p) => p.replace("./cs/", "").replace(".astro", ""))
    .filter((n) => !VYNECHAT.includes(n))
    .map((n) => (n === "index" ? "/cs/" : `/cs/${n}/`));
  const lekce = (await getCollection("lekceCs")).map((l) => `/cs/lekce/${l.id}/`);
  const adresy = site ? [...cesty, ...lekce].sort() : [];
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    adresy.map((a) => `  <url><loc>${new URL(a, site).href}</loc></url>`).join("\n") +
    `\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
