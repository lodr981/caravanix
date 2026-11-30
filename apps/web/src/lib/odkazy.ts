// Odkazy na naše nástroje v běžném textu (Radek 30. 11. 2026: „pokud někde odkazujeme uvnitř našeho webu,
// odkaz musí být aktivní“). Seznam zmínek je v content/cs/odkazy.json a čte ho i brána tools/odkazy.mjs.
// Tři podoby: HTML pro `set:html` v Astro, uzly pro React a rehype plugin pro Markdown příruček.
// Stránka nikdy neodkazuje sama na sebe: Astro a React předají aktuální adresu.
import { createElement, Fragment, type ReactNode } from "react";
import seznam from "../../../../content/cs/odkazy.json";

interface Zminka {
  re: RegExp;
  url: string;
}

/** Třída odkazu v textu. Vzhled je běžný odkaz webu (podtržení, barva a fokus z base.css). */
export const TRIDA_ODKAZU = "cx-odkaz";

// Vzor má příznaky „giu“ jako v bráně. Mezera ve vzoru odpovídá i nezlomitelné mezeře a zalomení řádku
// (brána mezery v textu stránky slučuje, takže zmínka rozdělená řádkem je pro ni pořád zmínka).
const ZMINKY: Zminka[] = (seznam as { vzor: string; url: string }[]).map(({ vzor, url }) => ({
  re: new RegExp(vzor.replace(/ /g, "\\s+"), "giu"),
  url,
}));

/** Adresa bez dotazu a kotvy, vždy s lomítkem na konci (/cs/otazky → /cs/otazky/). */
const normalizuj = (url: string) => {
  const cesta = url.split(/[?#]/)[0] ?? "";
  return cesta.endsWith("/") ? cesta : `${cesta}/`;
};

export interface Cast {
  text: string;
  /** Adresa, když je část zmínkou o nástroji. */
  url?: string;
}

/** Rozdělí text na obyčejné části a zmínky. Překrývající se zmínky vyhrává ta dřívější, při shodě delší. */
export function rozdelNaOdkazy(text: string, aktualniUrl?: string): Cast[] {
  const aktualni = aktualniUrl ? normalizuj(aktualniUrl) : undefined;
  const casti: Cast[] = [];
  let i = 0;
  for (;;) {
    let nej: { od: number; do: number; url: string } | null = null;
    for (const z of ZMINKY) {
      if (z.url === aktualni) continue;
      z.re.lastIndex = i;
      const m = z.re.exec(text);
      if (!m || m[0] === "") continue;
      const delka = m[0].length;
      if (!nej || m.index < nej.od || (m.index === nej.od && delka > nej.do - nej.od)) nej = { od: m.index, do: m.index + delka, url: z.url };
    }
    if (!nej) break;
    if (nej.od > i) casti.push({ text: text.slice(i, nej.od) });
    casti.push({ text: text.slice(nej.od, nej.do), url: nej.url });
    i = nej.do;
  }
  if (i < text.length) casti.push({ text: text.slice(i) });
  return casti;
}

const escapuj = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Escapovaný text se zmínkami jako odkazy (pro `set:html` v Astro). */
export function odkazyHtml(text: string | undefined, aktualniUrl?: string): string {
  return rozdelNaOdkazy(text ?? "", aktualniUrl)
    .map((c) => (c.url ? `<a class="${TRIDA_ODKAZU}" href="${escapuj(c.url)}">${escapuj(c.text)}</a>` : escapuj(c.text)))
    .join("");
}

/** Text se zmínkami jako odkazy (React). Na serveru i v prohlížeči stejný výstup, hydratace sedí. */
export function Odkazy({ text, aktualni }: { text: string | undefined; aktualni?: string }): ReactNode {
  const casti = rozdelNaOdkazy(text ?? "", aktualni);
  return createElement(
    Fragment,
    null,
    ...casti.map((c, k) => (c.url ? createElement("a", { key: k, className: TRIDA_ODKAZU, href: c.url }, c.text) : c.text)),
  );
}

// ---------- rehype: Markdown příruček ----------
// Astro 7 převádí Markdown procesorem Sätteri (výchozí, součást Astra). Klasické `markdown.rehypePlugins` by
// potřebovaly nový balíček @astrojs/markdown-remark, proto je plugin HAST pluginem Sätteri
// (`markdown.processor: satteri({ hastPlugins: [rehypeOdkazy] })` v astro.config.mjs). Strom procházíme ručně.

interface UzelHast {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: readonly UzelHast[];
}
interface KontextHast {
  replaceNode(uzel: UzelHast, nove: UzelHast[]): void;
}

/** Prvky, do kterých odkaz nepatří (odkaz v odkazu, nadpis, kód) nebo kde by rozbil ovládání. */
const PRESKOCIT = new Set(["a", "h1", "h2", "h3", "code", "pre", "script", "style", "button", "label", "summary", "option", "textarea", "svg"]);

function projdi(uzel: UzelHast, ctx: KontextHast) {
  for (const dite of uzel.children ?? []) {
    if (dite.type === "text" && dite.value) {
      const casti = rozdelNaOdkazy(dite.value);
      if (!casti.some((c) => c.url)) continue;
      ctx.replaceNode(
        dite,
        casti.map((c) =>
          c.url
            ? { type: "element", tagName: "a", properties: { className: [TRIDA_ODKAZU], href: c.url }, children: [{ type: "text", value: c.text }] }
            : { type: "text", value: c.text },
        ),
      );
    } else if ((dite.type === "element" && !PRESKOCIT.has(dite.tagName ?? "")) || dite.type === "root") {
      projdi(dite, ctx);
    }
  }
}

/** HAST plugin: obalí zmínky v textu příruček odkazem (mimo a, h1–h3, code, pre). Příručky nejsou nástroje, sebe neodkazují. */
export const rehypeOdkazy = {
  name: "caravanix-odkazy",
  before(strom: UzelHast, ctx: KontextHast) {
    projdi(strom, ctx);
  },
};
