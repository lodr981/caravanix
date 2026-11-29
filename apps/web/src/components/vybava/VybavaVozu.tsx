// „Vybavení vozu“ – jeden výběr spotřebičů pro soběstačnost, kalkulačku spotřebičů a průvodce zapojením
// (docs/design/VYBAVENI.md). Počítá engine (vybaveni, spotrebaVybranych přes stav.ts); tady jen ovládání.
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import * as UI from "@caravanix/ui";
import { Badge, BarList, Button, ExamplePicker, IconPlug, IconPlus, OptionTiles, SegmentBar, SegmentedControl, Stepper, TextField, TilePicker } from "@caravanix/ui";
import type { Sezona, Soustava } from "@caravanix/engine";
import { Cislo, NBSP, fill, fmt, type Texts } from "../kalk/spolecne.tsx";
import {
  BEZ_OKRUHU,
  KATEGORIE,
  MAX_POLOZEK,
  NABIDKA,
  OBLASTI,
  OKRUH_ZASUVKY,
  SOUHRN,
  VOLBY,
  jePrevzaty,
  jeZasuvka,
  nastavVolbu,
  novyRadek,
  souhrnRadku,
  spotrebaVybavy,
  vlastniRadek,
  whVolby,
  zKatalogu,
  type Oblast,
  type PolozkaVybavy,
  type Vybava,
} from "./stav.ts";
import "./vybava.css";

type Kontext = "sobestacnost" | "spotrebice" | "zapojeni";
type Ikona = ComponentType<{ className?: string }>;

/** Ikona podle klíče z katalogu (Icon + klíč), jinak obecná zásuvka. */
export function ikonaPodleKlice(klic: string | undefined): Ikona {
  const I = klic ? (UI as unknown as Record<string, Ikona | undefined>)[`Icon${klic}`] : undefined;
  return I ?? IconPlug;
}
export const ikonaRadku = (r: PolozkaVybavy) => ikonaPodleKlice(zKatalogu(r.k)?.vybava?.ikona ?? (r.k === "vlastni" ? "Custom" : undefined));
/** Typ pro schéma (klíč ikony). */
export const typRadku = (r: PolozkaVybavy) => zKatalogu(r.k)?.vybava?.ikona ?? "Custom";
export const nazevRadku = (t: Texts, r: PolozkaVybavy) => r.n ?? t[`pol.${r.k}.kratky`] ?? zKatalogu(r.k)?.nazev ?? r.k;

/** Sestavy na start: schémata a položky navíc (počty a hodiny jsou příklad k úpravě). */
const SESTAVY: { id: string; ikona: string; sch: Record<Oblast, string>; navic: [string, number?][] }[] = [
  {
    id: "vikend",
    ikona: "Sun",
    sch: { va: "plyn", to: "bez", vo: "bez", ch: "kompresor" },
    navic: [["led-bodovka", 6], ["lampicka-cteci", 1], ["nabijeni-telefonu", 2], ["cerpadlo"], ["ventilator-strecha"], ["zasuvka-usb-c-60", 2], ["zasuvka-12v"]],
  },
  {
    id: "prace",
    ikona: "Laptop",
    sch: { va: "plyn", to: "nafta", vo: "plyn", ch: "kompresor" },
    navic: [
      ["notebook-usb-c-65"],
      ["monitor-24"],
      ["satelitni-internet"],
      ["router-lte"],
      ["kavovar-kapsle"],
      ["nabijeni-telefonu", 2],
      ["led-bodovka", 8],
      ["lampicka-cteci"],
      ["ventilator-strecha"],
      ["cerpadlo"],
      ["zasuvka-usb-c-100", 3],
      ["menic-maly-naprazdno"],
    ],
  },
  {
    id: "zima",
    ikona: "Snow",
    sch: { va: "plyn", to: "nafta", vo: "plyn", ch: "kompresor" },
    navic: [["vyhrivani-nadrze"], ["vyhrivani-potrubi"], ["led-bodovka", 6], ["nabijeni-telefonu"], ["cerpadlo"], ["hlasic-plynu"]],
  },
  {
    id: "rodina",
    ikona: "Family",
    sch: { va: "plyn", to: "plyn", vo: "plyn", ch: "kompresor" },
    navic: [
      ["led-bodovka", 10],
      ["lampicka-cteci", 4],
      ["nabijeni-telefonu", 4],
      ["nabijeni-tabletu", 2],
      ["televize-12v"],
      ["cerpadlo"],
      ["ventilator-strecha"],
      ["hlasic-plynu"],
      ["zasuvka-usb-c-60", 4],
    ],
  },
  {
    id: "bezPlynu",
    ikona: "Bolt",
    sch: { va: "indukce", to: "nafta", vo: "bojler230", ch: "kompresor" },
    navic: [["kavovar-kapsle"], ["konvice-nizkoprikonova"], ["led-bodovka", 6], ["notebook"], ["nabijeni-telefonu", 2], ["cerpadlo"], ["menic-maly-naprazdno"]],
  },
];

function sestavaNaVybavu(id: string): Vybava {
  const s = SESTAVY.find((x) => x.id === id)!;
  let v: Vybava = { sch: null, p: [], ok: [] };
  for (const o of OBLASTI) v = nastavVolbu(v, o, s.sch[o]);
  for (const [k, ks] of s.navic) {
    const kat = zKatalogu(k);
    if (!kat?.vybava) continue;
    const r = novyRadek(kat);
    v.p.push(ks ? { ...r, ks: String(ks) } : r);
  }
  return v;
}

// Nezlomitelná mezera jen mezi číslem a tím, co za ním následuje (jednotka, „×“); celé věty se zalamovat musí,
// jinak delší popis nebo nápověda roztáhne stránku na 360 px do strany (kontrola designéra 29. 11. 2026).
const N = (x: string) => x.replace(/(\d) (?=\S)/g, `$1${NBSP}`);

export interface VybavaVozuProps {
  t: Texts;
  kontext: Kontext;
  napeti: Soustava;
  /** Sezóna, pro kterou se ukazuje Wh (soběstačnost: podle měsíce). */
  sezona: Sezona;
  vybava: Vybava;
  onChange: (v: Vybava) => void;
  /** Zapojení: názvy okruhů pro výběr okruhu u řádku. */
  okruhy?: { id: string; nazev: string }[];
  /** Pod seznamem (tlačítka přenosu apod.). */
  children?: ReactNode;
}

export function VybavaVozu({ t, kontext, napeti, sezona, vybava, onChange, okruhy, children }: VybavaVozuProps) {
  const [otevreny, setOtevreny] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [hledat, setHledat] = useState("");
  const [filtr, setFiltr] = useState("vse");
  const [odebrany, setOdebrany] = useState<{ r: PolozkaVybavy; i: number } | null>(null);
  const [ohlaseni, setOhlaseni] = useState("");
  const vratitRef = useRef<HTMLButtonElement>(null);
  const seznamRef = useRef<HTMLHeadingElement>(null);
  /** Ohlášení přidání čte TilePicker; vlastní živá oblast jen pro ostatní změny (jinak by se četlo dvakrát). */
  const [ohlaseniPridani, setOhlaseniPridani] = useState("");
  const zapojeni = kontext === "zapojeni";
  const nazev = (r: PolozkaVybavy) => nazevRadku(t, r);

  const spotreba = useMemo(() => spotrebaVybavy(vybava, napeti, typRadku, nazev), [JSON.stringify(vybava), napeti]);
  const whRadku = (r: PolozkaVybavy) => spotreba.radky.find((x) => x.r.id === r.id)?.wh ?? null;
  const celkem = spotreba.vse.stav === "ok" ? spotreba.vse.sezony[sezona] : Number.NaN;

  // Ohlášení změny čtečce (zpožděně, ať nečte každé písmeno).
  useEffect(() => {
    if (!ohlaseni) return;
    const h = setTimeout(() => setOhlaseni(""), 4000);
    return () => clearTimeout(h);
  }, [ohlaseni]);
  useEffect(() => {
    if (odebrany) vratitRef.current?.focus();
  }, [odebrany]);

  const zmenRadek = (id: string, z: Partial<PolozkaVybavy>) => onChange({ ...vybava, p: vybava.p.map((r) => (r.id === id ? { ...r, ...z } : r)) });
  const odeber = (r: PolozkaVybavy) => {
    const i = vybava.p.findIndex((x) => x.id === r.id);
    // Řádek z volby schématu: odebrání přepne oblast na „bez“.
    let v: Vybava = { ...vybava, p: vybava.p.filter((x) => x.id !== r.id) };
    if (r.z && v.sch && !v.p.some((x) => x.z === r.z)) v = { ...v, sch: { ...v.sch, [r.z]: "bez" } };
    onChange(v);
    setOdebrany({ r, i });
    if (otevreny === r.id) setOtevreny(null);
  };
  const vrat = () => {
    if (!odebrany) return;
    const p = [...vybava.p];
    p.splice(Math.min(odebrany.i, p.length), 0, odebrany.r);
    onChange({ ...vybava, p });
    setOdebrany(null);
    // Tlačítko Vrátit zmizí: fokus na nadpis seznamu, ne na body (designer 29. 11.).
    requestAnimationFrame(() => seznamRef.current?.focus());
  };
  const pridej = (k: string) => {
    const kat = zKatalogu(k);
    if (!kat?.vybava) return;
    const existuje = vybava.p.find((r) => r.k === k && !r.z);
    if (existuje) zmenRadek(existuje.id, { ks: String(Math.min(50, (Number(existuje.ks) || 1) + 1)) });
    else if (vybava.p.length < MAX_POLOZEK) onChange({ ...vybava, p: [...vybava.p, novyRadek(kat)] });
    setOhlaseniPridani(fill(t["vy.pridano"], { n: t[`pol.${k}.kratky`] ?? kat.nazev }));
  };
  const pridejVlastni = () => {
    if (vybava.p.length >= MAX_POLOZEK) return;
    const r = vlastniRadek(t["vy.vlastniVychozi"] ?? "");
    onChange({ ...vybava, p: [...vybava.p, r] });
    setOtevreny(r.id);
  };

  // ---------- schémata ----------
  const schemata = (
    <section className="vy-schemata" aria-labelledby="vy-sch-h">
      <h3 id="vy-sch-h">{t["vy.schemata"]}</h3>
      <p className="cx-hint">{t["vy.schemataHint"]}</p>
      <div className="vy-schemata__mrizka">
        {OBLASTI.map((o) => {
          const volby = VOLBY[o];
          const whVsech = volby.map((x) => whVolby(o, x, napeti, typRadku));
          const nej = Math.max(1, ...whVsech.map((w) => (w ? w[sezona] : 0)));
          return (
            <OptionTiles
              key={o}
              name={`vy-${o}`}
              legend={t[`vy.oblast.${o}`]}
              value={vybava.sch?.[o] || null}
              // Věta k volbě patří pod její oblast, ne pod všechna schémata (kontrola designéra 29. 11.).
              hint={
                o === "vo" && vybava.sch?.vo === "plyn"
                  ? t["vy.vyplnteVodu"]
                  : o === "ch" && vybava.sch?.ch === "absorpce"
                    ? t["vy.absorpcePlyn"]
                    : o === "to" && vybava.sch?.to === "elektrina"
                      ? t["vy.elektrinaJenPripojka"]
                      : undefined
              }
              onChange={(volba) => {
                onChange(nastavVolbu(vybava, o, volba));
                setOhlaseni(`${t[`vy.oblast.${o}`]}: ${t[`vy.volba.${o}.${volba}`]}`);
              }}
              options={volby.map((x, i) => {
                const I = ikonaPodleKlice(x.ikona);
                const wh = whVsech[i];
                const kat = x.polozky.map((id) => zKatalogu(id)?.vybava).filter(Boolean);
                const stitek =
                  x.id === "bez" || x.polozky.length === 0
                    ? "bez"
                    : kat.some((k) => k!.pripojeni === "pripojka")
                      ? "pripojka"
                      : kat.some((k) => k!.pripojeni === "230")
                        ? "menic"
                        : x.polozky.some((id) => (zKatalogu(id)?.prikonW ?? 0) >= 150)
                          ? "velky12"
                          : "maly";
                return {
                  value: x.id,
                  label: t[`vy.volba.${o}.${x.id}`] ?? x.id,
                  icon: <I className="cx-icon" />,
                  badge: x.id === "bez" ? undefined : <Badge tone={stitek === "menic" ? "menic" : stitek === "pripojka" ? "pripojka" : "zdroj"}>{N(t[`vy.stitek.${stitek}`] ?? "")}</Badge>,
                  detail: zapojeni || wh === null ? undefined : N(fill(t["vy.whDen"], { wh: fmt(stitek === "pripojka" ? 0 : wh[sezona], 0) })),
                  share: zapojeni || wh === null || stitek === "pripojka" ? undefined : wh[sezona] / nej,
                  sub: !zapojeni && o === "to" && wh && stitek !== "pripojka" && wh.zima > 0 && sezona !== "zima" ? N(fill(t["vy.vZime"], { wh: fmt(wh.zima, 0) })) : undefined,
                };
              })}
            />
          );
        })}
      </div>
    </section>
  );

  // ---------- řádek ----------
  const popis = (r: PolozkaVybavy) => {
    if (jePrevzaty(r)) return fill(t["vy.popisPrevzato"], { wh: fmt(whRadku(r)?.[sezona] ?? 0, 0) });
    const w = r.w || "–";
    if (jeZasuvka(r)) return fill(t["vy.popisZasuvka"], { w });
    if (zapojeni) return fill(t["vy.popisW"], { w });
    if (r.f === "t") return fill(t["vy.popisT"], { w });
    if (r.f === "p") return fill(t["vy.popisP"], { w, po: r.po ?? "", mi: r.mi ?? "" });
    if (r.f === "s") return fill(t["vy.popisS"], { w, hl: r.hl ?? "", hz: r.hz ?? "" });
    return fill(t["vy.popisH"], { w, h: r.h ?? "" });
  };
  const radek = (r: PolozkaVybavy) => {
    const I = ikonaRadku(r);
    const kat = zKatalogu(r.k);
    const wh = whRadku(r);
    const chyba = !jePrevzaty(r) && wh === null;
    const otevreno = otevreny === r.id || (chyba && otevreny === null && spotreba.radky[spotreba.chybaIndex]?.r.id === r.id);
    const ks = Number(r.ks) || 1;
    const rozsah = kat?.rozsahW;
    const okruhNazev0 = zapojeni && !r.ac && r.okr ? okruhy?.find((o) => o.id === r.okr)?.nazev : undefined;
    // Okruh ukázat jen, když ho řádek sdílí s jinými (jinak by opakoval název řádku).
    const okruhNazev = okruhNazev0 && vybava.p.filter((x) => x.okr === r.okr).length > 1 ? fill(t["vy.vOkruhu"], { n: okruhNazev0 }) : undefined;
    return (
      <li key={r.id} className={`vy-radek${r.on || zapojeni ? "" : " vy-radek--vyp"}${chyba ? " vy-radek--chyba" : ""}`}>
        <div className="vy-radek__hlava">
          {!zapojeni && !r.pr ? (
            // Popisek obaluje zaškrtávátko jen kvůli dotykovému cíli 48 × 48 px (název nese aria-label).
            <label className="vy-radek__on">
              <input
                type="checkbox"
                checked={r.on}
                aria-label={fill(t["vy.pocitat"], { n: nazev(r) })}
                onChange={(e) => zmenRadek(r.id, { on: e.target.checked })}
              />
            </label>
          ) : null}
          <I className="cx-icon vy-radek__ikona" />
          <div className="vy-radek__text">
            <span className="vy-radek__nazev">
              {ks > 1 ? <span className="cx-num">{ks}×{NBSP}</span> : null}
              {nazev(r)}
            </span>
            <span className="vy-radek__popis">{N(popis(r))}</span>
            <span className="vy-radek__stitky">
              {r.ac && !r.pr ? <Badge tone="menic">{N(t["vy.stitek.menic"] ?? "")}</Badge> : null}
              {r.ac && r.vel ? <Badge tone="velky">{t["vy.stitek.velky"]}</Badge> : null}
              {r.pr ? <Badge tone="pripojka">{t["vy.stitek.pripojka"]}</Badge> : null}
              {r.z ? <Badge tone="neutral">{fill(t["vy.stitek.zVolby"], { oblast: t[`vy.oblast.${r.z}`] ?? "" })}</Badge> : null}
              {jePrevzaty(r) ? <Badge tone="prevzato">{t["vy.stitek.prevzato"]}</Badge> : null}
              {okruhNazev ? <Badge tone="neutral">{okruhNazev}</Badge> : null}
            </span>
          </div>
          {!zapojeni ? <span className="vy-radek__wh cx-num">{wh && !r.pr && !jeZasuvka(r) ? N(`${fmt(wh[sezona], 0)} Wh`) : "–"}</span> : null}
          <span className="vy-radek__akce">
            {!jePrevzaty(r) ? (
              <button type="button" className="cx-btn cx-btn--quiet" aria-expanded={otevreno} onClick={() => setOtevreny(otevreno ? null : r.id)}>
                <span>{t[otevreno ? "vy.hotovo" : "vy.upravit"]}</span>
              </button>
            ) : null}
            <button type="button" className="cx-btn cx-btn--quiet" onClick={() => odeber(r)}>
              <span>{t["vy.odebrat"]}</span>
            </button>
          </span>
        </div>
        {otevreno && !jePrevzaty(r) ? (
          <div className="vy-radek__uprava">
            {r.k === "vlastni" ? <TextField label={t["vy.vlastniNazev"]} value={r.n ?? ""} onChange={(n) => zmenRadek(r.id, { n })} /> : null}
            <div className="vy-radek__pole">
              <Stepper
                label={t["vy.ks"]}
                value={ks}
                min={1}
                max={50}
                onChange={(n) => zmenRadek(r.id, { ks: String(n) })}
                decLabel={fill(t["vy.ksMinus"], { n: nazev(r) })}
                incLabel={fill(t["vy.ksPlus"], { n: nazev(r) })}
              />
              <Cislo
                label={t["vy.prikon"]}
                unit="W"
                value={r.w}
                onChange={(w) => zmenRadek(r.id, { w })}
                min={0.1}
                max={r.ac ? 5000 : 3000}
                chyba={t["spol.rozsah"]!}
                hint={rozsah ? N(fill(t["vy.prikonHint"], { od: fmt(rozsah[0], rozsah[0] % 1 ? 1 : 0), do: fmt(rozsah[1], rozsah[1] % 1 ? 1 : 0) })) : t["vy.prikonHintVlastni"]}
              />
            </div>
            {!r.pr ? (
              <SegmentedControl
                legend={t["vy.napajeni"]}
                value={r.ac ? "ac" : "dc"}
                onChange={(x) => zmenRadek(r.id, x === "ac" ? { ac: true, okr: undefined } : { ac: false, vel: false, okr: r.id })}
                options={[
                  { value: "dc", label: N(t["vy.napajeni12"] ?? "") },
                  { value: "ac", label: N(t["vy.napajeni230"] ?? "") },
                ]}
              />
            ) : null}
            {r.ac && !r.pr ? (
              <label className="kalk-check">
                <input type="checkbox" checked={!!r.vel} onChange={(e) => zmenRadek(r.id, { vel: e.target.checked })} />
                <span>
                  {t["vy.velky"]} <span className="cx-hint">{t["vy.velkyHint"]}</span>
                </span>
              </label>
            ) : null}
            {!zapojeni && !jeZasuvka(r) ? (
              <>
                <SegmentedControl
                  legend={t["vy.cas"]}
                  value={r.f}
                  onChange={(f) => zmenRadek(r.id, { f })}
                  options={(["h", "p", "s", "t"] as const).map((f) => ({ value: f, label: t[`vy.cas.${f}`] ?? f }))}
                />
                <div className="vy-radek__pole">
                  {r.f === "h" ? <Cislo label={t["vy.hodin"]} unit="h" value={r.h ?? ""} onChange={(h) => zmenRadek(r.id, { h })} min={0} max={24} chyba={t["spol.rozsah"]!} /> : null}
                  {r.f === "p" ? (
                    <>
                      <Cislo label={t["vy.po"]} value={r.po ?? ""} onChange={(po) => zmenRadek(r.id, { po })} min={0} max={100} chyba={t["spol.rozsah"]!} />
                      <Cislo label={t["vy.mi"]} unit="min" value={r.mi ?? ""} onChange={(mi) => zmenRadek(r.id, { mi })} min={0} max={1440} chyba={t["spol.rozsah"]!} />
                    </>
                  ) : null}
                  {r.f === "s" ? (
                    <>
                      <Cislo label={t["vy.hl"]} unit="h" value={r.hl ?? ""} onChange={(hl) => zmenRadek(r.id, { hl })} min={0} max={24} chyba={t["spol.rozsah"]!} />
                      <Cislo label={t["vy.hj"]} unit="h" value={r.hj ?? ""} onChange={(hj) => zmenRadek(r.id, { hj })} min={0} max={24} chyba={t["spol.rozsah"]!} />
                      <Cislo label={t["vy.hz"]} unit="h" value={r.hz ?? ""} onChange={(hz) => zmenRadek(r.id, { hz })} min={0} max={24} chyba={t["spol.rozsah"]!} />
                    </>
                  ) : null}
                </div>
              </>
            ) : null}
            {zapojeni && !r.ac && okruhy ? (
              <div className="cx-field">
                <label className="cx-label" htmlFor={`vy-okr-${r.id}`}>
                  {t["vy.okruh"]}
                </label>
                <div className="cx-input">
                <select
                  id={`vy-okr-${r.id}`}
                  value={r.okr === r.id || !r.okr ? "__vlastni" : r.okr}
                  onChange={(e) => zmenRadek(r.id, { okr: e.target.value === "__vlastni" ? r.id : e.target.value })}
                >
                  <option value="__vlastni">{t["vy.okruhVlastni"]}</option>
                  <option value={OKRUH_ZASUVKY}>{t["vy.okruhZasuvky"]}</option>
                  <option value={BEZ_OKRUHU}>{t["vy.okruhBez"]}</option>
                  {okruhy
                    .filter((o) => o.id !== r.id && o.id !== OKRUH_ZASUVKY && o.id !== BEZ_OKRUHU)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.nazev}
                      </option>
                    ))}
                </select>
                </div>
              </div>
            ) : null}
            {kat?.poznamka ? <p className="cx-hint">{kat.poznamka}</p> : null}
          </div>
        ) : null}
      </li>
    );
  };

  // ---------- seznam po skupinách ----------
  const seznam = (
    <section className="vy-seznam" aria-labelledby="vy-sez-h">
      <h3 id="vy-sez-h" ref={seznamRef} tabIndex={-1}>
        {t["vy.seznam"]}
      </h3>
      {vybava.p.length === 0 ? <p className="cx-hint">{t["vy.prazdno"]}</p> : null}
      {SOUHRN.map((sk) => {
        const radky = vybava.p.filter((r) => souhrnRadku(r) === sk);
        if (radky.length === 0) return null;
        return (
          <div key={sk} className="vy-skupina">
            <h4 className="vy-skupina__h">{t[`vy.souhrn.${sk}`]}</h4>
            <ul className="vy-radky">{radky.map(radek)}</ul>
          </div>
        );
      })}
      {odebrany ? (
        <p className="vy-odebrano" role="status">
          {fill(t["vy.odebrano"], { n: nazev(odebrany.r) })}{" "}
          <button ref={vratitRef} type="button" className="cx-btn cx-btn--quiet" onClick={vrat}>
            <span>{t["vy.vratit"]}</span>
          </button>
        </p>
      ) : null}
    </section>
  );

  // ---------- přidávání ----------
  const dotaz = hledat.trim().toLocaleLowerCase("cs");
  const nalezene = NABIDKA.filter((k) => {
    const v = k.vybava!;
    if (filtr === "tip" ? !v.tip : filtr !== "vse" && v.kategorie !== filtr) return false;
    if (!dotaz) return true;
    return `${t[`pol.${k.id}.kratky`] ?? ""} ${t[`pol.${k.id}.hledat`] ?? ""} ${k.nazev}`.toLocaleLowerCase("cs").includes(dotaz);
  });
  const plno = vybava.p.length >= MAX_POLOZEK;
  const pridavani = (
    <div className="vy-pridat">
      <Button variant="secondary" icon={<IconPlus className="cx-icon" />} onClick={() => setPanel(!panel)} aria-expanded={panel}>
        {t[panel ? "vy.zavrit" : "vy.pridat"]}
      </Button>
      {panel ? (
        <TilePicker
          searchLabel={t["vy.hledat"] ?? ""}
          search={hledat}
          onSearch={setHledat}
          filterLegend={t["vy.filtr"] ?? ""}
          filters={[{ value: "vse", label: t["vy.kategorie.vse"] ?? "" }, ...KATEGORIE.map((k) => ({ value: k, label: t[`vy.kategorie.${k}`] ?? k })), { value: "tip", label: t["vy.kategorie.tip"] ?? "" }]}
          filter={filtr}
          onFilter={setFiltr}
          resultsText={fill(t["vy.nalezeno"], { n: String(nalezene.length + 1) })}
          announce={ohlaseniPridani}
          tiles={[
            ...nalezene.map((k) => {
              const I = ikonaPodleKlice(k.vybava!.ikona);
              const pocet = vybava.p.filter((r) => r.k === k.id).reduce((a, r) => a + (Number(r.ks) || 1), 0);
              const kde = k.vybava!.pripojeni === "pripojka" ? "vy.kdePripojka" : k.vybava!.pripojeni === "230" ? "vy.kde230" : "vy.kde12";
              const w = `${fmt(k.prikonW, k.prikonW % 1 ? 1 : 0)}${NBSP}W`;
              const nazevK = t[`pol.${k.id}.kratky`] ?? k.nazev;
              return {
                id: k.id,
                label: nazevK,
                icon: <I className="cx-icon" />,
                detail: N(`${w} · ${t[kde]}`),
                countText: pocet > 0 ? fill(t["vy.pridanoKs"], { n: String(pocet) }) : undefined,
                ariaLabel: fill(t["vy.pridatAria"], { n: nazevK, w: fmt(k.prikonW, k.prikonW % 1 ? 1 : 0), kde: t[kde] ?? "" }),
                onAdd: () => pridej(k.id),
                disabled: plno && !vybava.p.some((r) => r.k === k.id && !r.z),
              };
            }),
            { id: "vlastni", label: t["vy.vlastni"], icon: <UI.IconCustom className="cx-icon" />, ariaLabel: t["vy.vlastni"] ?? "", onAdd: pridejVlastni, disabled: plno },
          ]}
        />
      ) : null}
      {plno ? <p className="cx-hint">{t["vy.nad50"]}</p> : null}
      {(() => {
        const tipy = NABIDKA.filter((k) => k.vybava!.tip && !vybava.p.some((r) => r.k === k.id)).slice(0, 4);
        if (tipy.length === 0 || vybava.p.length === 0) return null;
        return (
          <div className="vy-tipy">
            <span className="vy-tipy__h">{t["vy.nezapomneli"]}</span>
            {tipy.map((k) => {
              const I = ikonaPodleKlice(k.vybava!.ikona);
              return (
                <button key={k.id} type="button" className="vy-tip" onClick={() => pridej(k.id)}>
                  <I className="cx-icon" /> {t[`pol.${k.id}.kratky`] ?? k.nazev}
                </button>
              );
            })}
          </div>
        );
      })()}
    </div>
  );

  // ---------- souhrn ----------
  const souhrn =
    zapojeni || vybava.p.length === 0 ? null : (
      <section className="vy-souhrn" aria-labelledby="vy-souhrn-h">
        <h3 id="vy-souhrn-h">{t["vy.spotrebaH"]}</h3>
        {spotreba.vse.stav === "ok" && spotreba.chybaIndex < 0 ? (
          <>
            <p className="vy-souhrn__cislo cx-num">{N(fill(t["vy.spotrebaDen"], { wh: fmt(celkem, 0) }))}</p>
            <ul className="vy-souhrn__sezony">
              {(["leto", "jaroPodzim", "zima"] as const).map((z) => (
                <li key={z} className={z === sezona ? "is-zvolena" : undefined}>
                  {N(fill(t["vy.spotrebaSezona"], { sezona: t[`vy.sezona.${z}`] ?? z, wh: fmt(spotreba.vse.stav === "ok" ? spotreba.vse.sezony[z] : 0, 0) }))}
                </li>
              ))}
            </ul>
            {spotreba.dc.stav === "ok" && spotreba.ac.stav === "ok" && celkem > 0 ? (
              <>
                <h4 className="vy-skupina__h">{t["vy.kudy"]}</h4>
                <SegmentBar
                  label={fill(t["vy.kudyAria"], { a: fmt(spotreba.dc.sezony[sezona], 0), b: fmt(spotreba.ac.sezony[sezona], 0) })}
                  parts={[
                    { label: N(t["vy.prime12"] ?? ""), value: spotreba.dc.sezony[sezona], valueText: N(`${fmt(spotreba.dc.sezony[sezona], 0)} Wh`), fill: "solid" },
                    { label: N(t["vy.presMenic"] ?? ""), value: spotreba.ac.sezony[sezona], valueText: N(`${fmt(spotreba.ac.sezony[sezona], 0)} Wh`), fill: "hatch" },
                  ]}
                />
              </>
            ) : null}
            {spotreba.vse.poradi[sezona].length > 0 ? (
              <BarList
                caption={t["vy.zrouti"]}
                rows={spotreba.vse.poradi[sezona].slice(0, 5).map((i, j) => {
                  const x = spotreba.radky[i]!;
                  const I = ikonaRadku(x.r);
                  const prvni = spotreba.radky[spotreba.vse.stav === "ok" ? spotreba.vse.poradi[sezona][0]! : 0]!.wh?.[sezona] ?? 1;
                  return {
                    label: nazev(x.r),
                    icon: <I className="cx-icon" />,
                    value: N(`${fmt(x.wh?.[sezona] ?? 0, 0)} Wh`),
                    share: prvni > 0 ? (x.wh?.[sezona] ?? 0) / prvni : 0,
                    tone: j === 0 ? "copper" : "muted",
                  };
                })}
              />
            ) : null}
          </>
        ) : spotreba.chybaIndex >= 0 ? (
          <p className="cx-hint">{fill(t["vy.chyba"], { n: nazev(vybava.p[spotreba.chybaIndex]!) })}</p>
        ) : null}
      </section>
    );

  return (
    <div className={`vy vy--${kontext}`}>
      <ExamplePicker
        title={t["vy.sestavy"]}
        hint={t["vy.sestavyHint"]}
        items={SESTAVY.map((s) => {
          const I = ikonaPodleKlice(s.ikona);
          return { id: s.id, label: t[`vy.sestava.${s.id}`] ?? s.id, description: t[`vy.sestava.${s.id}Popis`], icon: <I className="cx-icon" /> };
        })}
        activeId={null}
        onSelect={(id) => {
          onChange(sestavaNaVybavu(id));
          setOtevreny(null);
          setOdebrany(null);
        }}
      />
      {schemata}
      <div className="vy-telo">
        <div className="vy-telo__hlavni">
          {seznam}
          {pridavani}
          {children}
        </div>
        {souhrn}
      </div>
      <p className="cx-visually-hidden" aria-live="polite">
        {ohlaseni ? `${ohlaseni} ${Number.isFinite(celkem) && !zapojeni ? N(fill(t["vy.spotrebaDen"], { wh: fmt(celkem, 0) })) : ""}` : ""}
      </p>
    </div>
  );
}
