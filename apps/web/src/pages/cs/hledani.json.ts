// Index pro chytré hledání (apps/web/src/lib/hledani.ts): při sestavení posbírá příručky, nástroje, otázky,
// spotřebiče a stránky do jednoho JSON. Načítá se až při prvním použití hledání.
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { dodavky, spotrebice } from "@caravanix/data";
import type { DataHledani, DokumentHledani } from "../../lib/hledani.ts";
import web from "../../../../../content/cs/web.json";
import otazky from "../../../../../content/cs/otazky.json";
import hledani from "../../../../../content/cs/hledani.json";
import zapojeni from "../../../../../content/cs/zapojeni.json";
import spotrebiceTexty from "../../../../../content/cs/spotrebice.json";
import obytnak from "../../../../../content/cs/obytnak.json";
import dodavkyTexty from "../../../../../content/cs/dodavky.json";

/** Markdown na prostý text (odkazy, zvýraznění, nadpisy, seznamy). */
function prostyText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/[*_`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const nadpisy = (md: string) =>
  [...md.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => prostyText(m[1]!)).join(" · ");

export const GET: APIRoute = async () => {
  const docs: DokumentHledani[] = [];

  // Nástroje (kalkulačky) z úvodní stránky.
  for (const k of [...web["home.kalk"], ...web["home.kalkStavba"]] as { href: string; nazev: string; text: string; hledat?: string }[])
    docs.push({ id: `nastroj:${k.href}`, typ: "nastroj", t: k.nazev, d: k.text, k: k.hledat, u: k.href });

  // Další stránky.
  const stranky: { u: string; t: { title: string; description: string; lead?: string } }[] = [
    { u: "/cs/zapojeni/", t: zapojeni as never },
    { u: "/cs/spotrebice/", t: spotrebiceTexty as never },
    { u: "/cs/otazky/", t: otazky as never },
    { u: "/cs/hotovy-obytnak/", t: obytnak as never },
  ];
  for (const s of stranky)
    docs.push({ id: `stranka:${s.u}`, typ: s.u === "/cs/zapojeni/" ? "nastroj" : "stranka", t: s.t.title.split(" – ")[0]!.split(" | ")[0]!, d: s.t.description, b: s.t.lead, u: s.u });

  // Příručky.
  for (const l of await getCollection("lekceCs")) {
    const body = l.body ?? "";
    docs.push({
      id: `lekce:${l.id}`,
      typ: "lekce",
      t: l.data.titulek,
      d: l.data.popis,
      k: [l.data.mytus, l.data.zasada].filter(Boolean).join(" "),
      h: nadpisy(body),
      b: prostyText(body).slice(0, 6000),
      u: `/cs/lekce/${l.id}/`,
    });
  }

  // Časté otázky.
  for (const tema of otazky.temata as { id: string; nazev: string; otazky: { id: string; otazka: string; odpoved: string }[] }[])
    for (const q of tema.otazky)
      docs.push({ id: `otazka:${q.id}`, typ: "otazka", t: q.otazka, d: q.odpoved, k: tema.nazev, u: `/cs/otazky/#${q.id}` });

  // Katalog spotřebičů.
  for (const p of spotrebice.polozky as unknown as { id: string; nazev: string; poznamka?: string; prikonW?: number }[])
    docs.push({ id: `spotrebic:${p.id}`, typ: "spotrebic", t: p.nazev, d: p.poznamka ?? "", u: "/cs/spotrebice/" });

  // Katalog dodávek: modely a motory (kód, rozvod, slabá místa, mýty).
  docs.push({ id: "stranka:/cs/dodavky/", typ: "stranka", t: dodavkyTexty.h1, d: dodavkyTexty.description, u: "/cs/dodavky/" });
  for (const m of dodavky.modely)
    docs.push({ id: `dodavka:${m.id}`, typ: "dodavka", t: `${m.znacka} ${m.model} ${m.generace}`, d: [m.poznamka, m.dvojcata.join(", ")].filter(Boolean).join(" · "), k: `${m.od} ${m.do ?? ""}`, u: `/cs/dodavky/#model-${m.id}` });
  for (const m of dodavky.motory)
    docs.push({
      id: `motor:${m.id}`,
      typ: "dodavka",
      t: m.nazev,
      k: [m.kod, m.palivo, m.rozvod.typ === "retez" ? "řetěz" : m.rozvod.typ === "remen" ? "řemen" : m.rozvod.typ, ...m.olej.specifikace].join(" "),
      d: [m.nedoporucit?.text, ...m.pozor.map((p) => p.text)].filter(Boolean).join(" "),
      b: m.myty.map((x) => `${x.tvrzeni} ${x.pravda}`).join(" "),
      u: `/cs/dodavky/#motor-${m.id}`,
    });

  const data: DataHledani = { docs, synonyma: (hledani as { synonyma: string[][] }).synonyma };
  return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
