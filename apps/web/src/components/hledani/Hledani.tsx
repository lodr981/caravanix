// Chytré hledání s našeptávačem (hlavička) a stránka výsledků /cs/hledat/. Index /cs/hledani.json se stáhne
// až při prvním použití; hledá apps/web/src/lib/hledani.ts, čísla chytrých odpovědí počítá engine (lib/odpovedi.ts).
// Vzor přístupnosti: WAI-ARIA combobox se seznamem (aria-activedescendant).
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { IconSearch } from "@caravanix/ui";
import { hledej, postavIndex, type DataHledani, type Index, type TypDokumentu, type Vysledek } from "../../lib/hledani.ts";
import { bezVelicin, odpoved, type Odpoved } from "../../lib/odpovedi.ts";
import { fill, fmt, type Texts } from "../kalk/spolecne.tsx";
import "./Hledani.css";

let indexSlib: Promise<Index> | null = null;
function nactiIndex(): Promise<Index> {
  indexSlib ??= fetch("/cs/hledani.json")
    .then((r) => r.json() as Promise<DataHledani>)
    .then(postavIndex)
    .catch((e) => {
      indexSlib = null;
      throw e;
    });
  return indexSlib;
}

const DESETINY: Record<string, number> = { prurez: 1, rosnyBod: 1, teplota: 0, vlhkost: 0, delka: 1, napeti: 1, hodin: 1 };

export function textOdpovedi(t: Texts, o: Odpoved): string {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(o.hodnoty)) vars[k] = fmt(v, DESETINY[k] ?? 0);
  return fill(t[`odp.${o.druh}`], vars);
}

function Zvyrazneny({ text, rozsahy }: { text: string; rozsahy: [number, number][] }) {
  const casti: ReactNode[] = [];
  let pos = 0;
  rozsahy.forEach(([od, d], i) => {
    if (od > pos) casti.push(text.slice(pos, od));
    casti.push(<mark key={i}>{text.slice(od, d)}</mark>);
    pos = d;
  });
  casti.push(text.slice(pos));
  return <>{casti}</>;
}

const TYPY: TypDokumentu[] = ["nastroj", "lekce", "otazka", "dodavka", "stranka", "spotrebic"];

interface Props {
  t: Texts;
  /** hlavička = pole s našeptávačem; stránka = pole a úplný seznam výsledků */
  rezim: "hlavicka" | "stranka";
}

export function Hledani({ t, rezim }: Props) {
  const id = useId();
  const [dotaz, setDotaz] = useState("");
  const [ix, setIx] = useState<Index | null>(null);
  const [chyba, setChyba] = useState(false);
  const [otevreno, setOtevreno] = useState(false);
  const [aktivni, setAktivni] = useState(-1);
  const [filtr, setFiltr] = useState<TypDokumentu | "vse">("vse");
  const vstup = useRef<HTMLInputElement>(null);
  const obal = useRef<HTMLDivElement>(null);

  const nacti = () => {
    if (ix || chyba) return;
    nactiIndex().then(setIx, () => setChyba(true));
  };

  // Stránka výsledků: dotaz z adresy (?q=), index hned.
  useEffect(() => {
    if (rezim !== "stranka") return;
    const q = new URLSearchParams(location.search).get("q") ?? "";
    setDotaz(q);
    nacti();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Klávesa „/“ zaměří hledání v hlavičce (mimo psaní do jiného pole).
  useEffect(() => {
    if (rezim !== "hlavicka") return;
    const onKey = (e: KeyboardEvent) => {
      const cil = e.target as HTMLElement | null;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (cil && (cil.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(cil.tagName))) return;
      e.preventDefault();
      // Na telefonu a tabletu je pole schované za tlačítkem Hledat: nejdřív panel otevřít (Zaklad.astro).
      document.dispatchEvent(new Event("cx-hledani-otevrit"));
      vstup.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [rezim]);

  // Zavřít našeptávač kliknutím mimo.
  useEffect(() => {
    if (rezim !== "hlavicka" || !otevreno) return;
    const onDown = (e: PointerEvent) => {
      if (obal.current && !obal.current.contains(e.target as Node)) setOtevreno(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [rezim, otevreno]);

  const chytra = useMemo(() => (dotaz.trim() ? odpoved(dotaz) : null), [dotaz]);
  // S chytrou odpovědí hledáme text bez čísel a jednotek („kabel 100 A 3 m“ → „kabel“).
  const textDotazu = chytra ? bezVelicin(dotaz) || dotaz : dotaz;
  const vysledky: Vysledek[] = useMemo(() => (ix && textDotazu.trim() ? hledej(ix, textDotazu, rezim === "stranka" ? 60 : 7) : []), [ix, textDotazu, rezim]);
  const stranka = `/cs/hledat/?q=${encodeURIComponent(dotaz.trim())}`;

  // Stránka: dotaz do adresy bez nové položky historie.
  useEffect(() => {
    if (rezim !== "stranka") return;
    const u = new URL(location.href);
    if (dotaz.trim()) u.searchParams.set("q", dotaz.trim());
    else u.searchParams.delete("q");
    history.replaceState(null, "", u);
  }, [dotaz, rezim]);

  // Položky našeptávače: chytrá odpověď, výsledky, „všechny výsledky“.
  const polozky = useMemo(() => {
    const p: { klic: string; href: string }[] = [];
    if (chytra) p.push({ klic: "odpoved", href: chytra.odkaz });
    for (const v of vysledky) p.push({ klic: v.doc.id, href: v.doc.u });
    if (dotaz.trim()) p.push({ klic: "vse", href: stranka });
    return p;
  }, [chytra, vysledky, dotaz, stranka]);

  useEffect(() => setAktivni(-1), [dotaz]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (rezim !== "hlavicka") return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOtevreno(true);
      setAktivni((a) => (polozky.length ? (a + 1) % polozky.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAktivni((a) => (polozky.length ? (a <= 0 ? polozky.length - 1 : a - 1) : -1));
    } else if (e.key === "Enter") {
      const cil = aktivni >= 0 ? polozky[aktivni] : null;
      if (cil) {
        e.preventDefault();
        location.href = cil.href;
      }
    } else if (e.key === "Escape") {
      if (otevreno) setOtevreno(false);
      else setDotaz("");
    }
  };

  const typ = (d: TypDokumentu) => t[`typ.${d}`] ?? d;
  const idPolozky = (i: number) => `${id}-p-${i}`;
  const ukazSeznam = rezim === "hlavicka" && otevreno && dotaz.trim().length > 0;
  const pocty = useMemo(() => {
    const c: Partial<Record<TypDokumentu, number>> = {};
    for (const v of vysledky) c[v.doc.typ] = (c[v.doc.typ] ?? 0) + 1;
    return c;
  }, [vysledky]);
  const viditelne = rezim === "stranka" && filtr !== "vse" ? vysledky.filter((v) => v.doc.typ === filtr) : vysledky;

  const kartaOdpovedi = (o: Odpoved, i: number) => (
    <a
      className={`hl-odpoved${aktivni === i ? " je-aktivni" : ""}`}
      href={o.odkaz}
      id={rezim === "hlavicka" ? idPolozky(i) : undefined}
      role={rezim === "hlavicka" ? "option" : undefined}
      aria-selected={rezim === "hlavicka" ? aktivni === i : undefined}
    >
      <span className="hl-odpoved__stitek">{t["odp.stitek"]}</span>
      <span className="hl-odpoved__text">{textOdpovedi(t, o)}</span>
      <span className="hl-odpoved__odkaz">{t[`odp.${o.druh}.odkaz`]}</span>
    </a>
  );

  return (
    <div className={`hl hl--${rezim}`} ref={obal}>
      <form
        role="search"
        action="/cs/hledat/"
        method="get"
        className="hl-formular"
        onSubmit={(e) => {
          if (rezim === "stranka") e.preventDefault();
        }}
      >
        <label className="cx-visually-hidden" htmlFor={`${id}-q`}>
          {t["pole"]}
        </label>
        <span className="hl-ikona" aria-hidden="true">
          <IconSearch className="cx-icon" />
        </span>
        <input
          ref={vstup}
          id={`${id}-q`}
          name="q"
          type="search"
          className="hl-vstup"
          placeholder={t[rezim === "hlavicka" ? "placeholder" : "placeholderStranka"]}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          value={dotaz}
          onFocus={() => {
            nacti();
            setOtevreno(true);
          }}
          onChange={(e) => {
            setDotaz(e.target.value);
            setOtevreno(true);
          }}
          onKeyDown={onKeyDown}
          {...(rezim === "hlavicka"
            ? {
                role: "combobox",
                "aria-expanded": ukazSeznam,
                "aria-controls": `${id}-seznam`,
                "aria-autocomplete": "list" as const,
                "aria-activedescendant": aktivni >= 0 ? idPolozky(aktivni) : undefined,
              }
            : {})}
        />
        {rezim === "hlavicka" && <kbd className="hl-zkratka" aria-hidden="true">/</kbd>}
      </form>

      {/* Oznámení počtu výsledků pro čtečky (bez přeskakování fokusu). */}
      <p className="cx-visually-hidden" aria-live="polite">
        {dotaz.trim() && ix ? fill(t["pocet"], { pocet: String(vysledky.length) }) : ""}
      </p>

      {ukazSeznam && (
        <div className="hl-seznam" id={`${id}-seznam`} role="listbox" aria-label={t["seznam"]}>
          {!ix && !chyba && <p className="hl-stav">{t["nacitam"]}</p>}
          {chyba && <p className="hl-stav">{t["chybaIndexu"]}</p>}
          {chytra && kartaOdpovedi(chytra, 0)}
          {vysledky.map((v, i) => {
            const j = i + (chytra ? 1 : 0);
            return (
              <a key={v.doc.id} className={`hl-polozka${aktivni === j ? " je-aktivni" : ""}`} href={v.doc.u} id={idPolozky(j)} role="option" aria-selected={aktivni === j}>
                <span className={`hl-typ hl-typ--${v.doc.typ}`}>{typ(v.doc.typ)}</span>
                <span className="hl-nazev">{v.doc.t}</span>
                <span className="hl-uryvek">
                  <Zvyrazneny text={v.uryvek} rozsahy={v.zvyrazneni} />
                </span>
              </a>
            );
          })}
          {ix && vysledky.length === 0 && !chytra && <p className="hl-stav">{t["nic"]}</p>}
          {dotaz.trim() && (
            <a className={`hl-vse${aktivni === polozky.length - 1 ? " je-aktivni" : ""}`} href={stranka} id={idPolozky(polozky.length - 1)} role="option" aria-selected={aktivni === polozky.length - 1}>
              {fill(t["vse"], { dotaz: dotaz.trim() })}
            </a>
          )}
        </div>
      )}

      {rezim === "stranka" && (
        <div className="hl-vysledky">
          {!dotaz.trim() && (
            <div className="hl-tipy">
              <p>{t["tipy"]}</p>
              <ul>
                {(t["tipySeznam"] ?? "").split("|").map((x) => (
                  <li key={x}>
                    <button type="button" className="hl-tip" onClick={() => setDotaz(x)}>
                      {x}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {chytra && kartaOdpovedi(chytra, -2)}
          {dotaz.trim() && ix && vysledky.length > 0 && (
            <div className="hl-filtry" role="group" aria-label={t["filtr"]}>
              {(["vse", ...TYPY] as const)
                .filter((x) => x === "vse" || pocty[x])
                .map((x) => (
                  <button key={x} type="button" className="hl-filtr" aria-pressed={filtr === x} onClick={() => setFiltr(x)}>
                    {x === "vse" ? t["filtrVse"] : typ(x)} <span className="hl-filtr__pocet">{x === "vse" ? vysledky.length : pocty[x]}</span>
                  </button>
                ))}
            </div>
          )}
          {dotaz.trim() && !ix && !chyba && <p className="hl-stav">{t["nacitam"]}</p>}
          {chyba && <p className="hl-stav">{t["chybaIndexu"]}</p>}
          {dotaz.trim() && ix && vysledky.length === 0 && (
            <p className="hl-stav">
              {t["nic"]} <a href="/cs/otazky/">{t["nicOtazky"]}</a>
            </p>
          )}
          <ol className="hl-seznam-stranka">
            {viditelne.map((v) => (
              <li key={v.doc.id}>
                <a className="hl-polozka" href={v.doc.u}>
                  <span className={`hl-typ hl-typ--${v.doc.typ}`}>{typ(v.doc.typ)}</span>
                  <span className="hl-nazev">{v.doc.t}</span>
                  <span className="hl-uryvek">
                    <Zvyrazneny text={v.uryvek} rozsahy={v.zvyrazneni} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
