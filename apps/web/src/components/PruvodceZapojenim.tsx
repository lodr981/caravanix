// Průvodce zapojením (docs/KALKULACKY_ALFA.md, kapitola H): uživatel naklikne baterii, nabíjení a spotřebiče,
// engine (navrhZapojeni + navrhSchematu) sestaví schéma s průřezy a pojistkami. Komponenta nic nepočítá,
// jen sčítá metry a kusy z výsledků enginu do nákupního seznamu a skládá odkazy do kalkulaček.
import { useEffect, useMemo, useRef, useState } from "react";
import { kontrolaZapojeni, navrhSchematu, navrhZapojeni, vybaveni, VYCHOZI_DELKA_SPOTREBICE, VYCHOZI_DELKY, type DruhKontroly, type PolozkaKontroly, type SpotrebicZapojeni } from "@caravanix/engine";
import { Button, ExamplePicker, FuseBox, IconArrowRight, IconBattery, IconBlock, IconBolt, IconFridge, IconInfo, IconInverter, IconOk, IconSnow, IconSun, IconVan, IconWarn, Notice, SegmentedControl } from "@caravanix/ui";
import { VybavaVozu, ikonaPodleKlice, nazevRadku, typRadku } from "./vybava/VybavaVozu.tsx";
import { BEZ_OKRUHU, MAX_OKRUHU, OKRUH_ZASUVKY, PRAZDNA, ctiVybavu, doZapojeni, novyRadek, nastavVolbu, platnaVybava, ulozVybavu, zKatalogu, type PolozkaVybavy, type Vybava } from "./vybava/stav.ts";
import { ZiveSchema } from "./ZiveSchema.tsx";
import { BlokoveSchema } from "./BlokoveSchema.tsx";
import { doporuceniVyrobcu, spotrebice } from "@caravanix/data";
import { Cislo, CisloPosuvnik, NBSP, Prevzato, Sdileni, cislo, fill, fmt, useStavVUrl, useUlozDoCesty, type Texts } from "./kalk/spolecne.tsx";
import "./PruvodceZapojenim.css";
import "./Kontroly.css";
import { Odkazy } from "../lib/odkazy.ts";

/** Nabídka spotřebičů 12 V. Příkony z katalogu spotřebičů (K-SPOTR), zásuvka a světla jako v projektu R1. */
const NABIDKA: (SpotrebicZapojeni & { katalog: string })[] = [
  { id: "lednice", typ: "lednice", nazev: "", prikonW: 45, ubytekProc: 3, rezimy: ["den", "noc", "jizda", "kemp"], katalog: "lednice-kompresor", vyrobce: "secop-bd35f-bd50f" },
  { id: "svetla", typ: "svetla", nazev: "", prikonW: 10.2, ubytekProc: 10, rezimy: ["noc", "kemp"], katalog: "6 × led-bodovka" },
  { id: "cerpadlo", typ: "cerpadlo", nazev: "", prikonW: 41, ubytekProc: 5, rezimy: ["den", "noc", "kemp"], katalog: "cerpadlo", vyrobce: "lilie" },
  { id: "zasuvka", typ: "zasuvka", nazev: "", prikonW: 60, ubytekProc: 5, rezimy: ["den", "noc", "jizda", "kemp"], katalog: "R1" },
  { id: "topeni", typ: "topeni", nazev: "", prikonW: 80, ubytekProc: 5, rezimy: ["den", "noc", "kemp"], katalog: "topeni-nafta-start" },
  { id: "ventilator", typ: "ventilator", nazev: "", prikonW: 12, ubytekProc: 5, rezimy: ["den", "noc", "kemp"], katalog: "ventilator-strecha" },
  { id: "televize", typ: "televize", nazev: "", prikonW: 15, ubytekProc: 5, rezimy: ["noc", "kemp"], katalog: "televize-12v" },
  { id: "internet", typ: "internet", nazev: "", prikonW: 35, ubytekProc: 3, rezimy: ["den", "noc", "kemp"], katalog: "satelitni-internet" },
  { id: "vyhrivani", typ: "vyhrivani", nazev: "", prikonW: 38, ubytekProc: 5, rezimy: ["noc", "kemp"], katalog: "vyhrivani-nadrze" },
];

/** Starý výběr z pevné nabídky (sp, do 29. 11. 2026) → společné vybavení (kap. O). Id jsou pevná kvůli hydrataci. */
const ZE_STARE_NABIDKY: Record<string, [string, number] | "topeni"> = {
  lednice: ["lednice-kompresor", 1],
  svetla: ["led-bodovka", 6],
  cerpadlo: ["cerpadlo", 1],
  ventilator: ["ventilator-strecha", 1],
  televize: ["televize-12v", 1],
  internet: ["satelitni-internet", 1],
  vyhrivani: ["vyhrivani-nadrze", 1],
  topeni: "topeni",
};
function zeStareNabidky(sp: string[]): Vybava {
  let v: Vybava = { sch: null, p: [], ok: [] };
  for (const id of sp) {
    const m = ZE_STARE_NABIDKY[id];
    if (m === "topeni") {
      v = nastavVolbu(v, "to", "nafta");
      continue;
    }
    if (id === "zasuvka") {
      v.p.push({ id: "zasuvka", k: "vlastni", n: "Zásuvka 12 V", ks: "1", w: "60", ac: false, f: "h", h: "2", hl: "2", hj: "2", hz: "2", po: "1", mi: "10", on: true, okr: OKRUH_ZASUVKY });
      continue;
    }
    const kat = m ? zKatalogu(m[0]) : undefined;
    if (!kat?.vybava) continue;
    v.p.push({ ...novyRadek(kat), ks: String(m![1]) });
  }
  // Pevná id: id = id staré položky, vlastní okruh = id.
  const p = v.p.map((r, i): PolozkaVybavy => {
    const id = r.z ? `${r.z}${i}` : sp.find((x) => ZE_STARE_NABIDKY[x] !== "topeni" && Array.isArray(ZE_STARE_NABIDKY[x]) && (ZE_STARE_NABIDKY[x] as [string, number])[0] === r.k) ?? r.id;
    const okr = r.okr === r.id ? id : r.okr === "topeni" ? "topeni" : r.okr;
    return { ...r, id, ...(okr ? { okr } : {}) };
  });
  return { ...v, p };
}

const VYCHOZI = {
  u: 12 as number,
  ah: "100",
  sol: true,
  wp: "200",
  boo: true,
  ba: "30",
  nab: false,
  na: "15",
  men: false,
  mw: "1000",
  sp: ["lednice", "svetla", "cerpadlo", "zasuvka"] as string[],
  d: {} as Record<string, string>,
  uv: 12 as number,
  bms: "",
  mx: "",
  nb: 1 as number,
  zdroj230: "kemp",
  vb: zeStareNabidky(["lednice", "svetla", "cerpadlo", "zasuvka"]) as Vybava,
};
type Stav = typeof VYCHOZI;

/** Vzorové sestavy na start (typické sestavy, upravte je podle sebe). */
const SESTAVY: { id: string; ikona: typeof IconSun; stav: Partial<Stav> }[] = [
  { id: "vikend", ikona: IconSun, stav: { u: 12, ah: "100", sol: true, wp: "200", boo: true, ba: "30", nab: false, men: false, sp: ["lednice", "svetla", "cerpadlo", "zasuvka"] } },
  { id: "cestovatel", ikona: IconVan, stav: { u: 12, ah: "200", sol: true, wp: "400", boo: true, ba: "50", nab: true, na: "20", men: true, mw: "1000", sp: ["lednice", "svetla", "cerpadlo", "zasuvka", "ventilator", "internet"] } },
  { id: "zima", ikona: IconSnow, stav: { u: 12, ah: "300", sol: true, wp: "300", boo: true, ba: "50", nab: true, na: "30", men: true, mw: "2000", sp: ["lednice", "svetla", "cerpadlo", "zasuvka", "topeni", "vyhrivani"] } },
];

const cele = (n: number | undefined) => (n === undefined ? undefined : String(Math.round(n)));
const kod = (o: unknown) => encodeURIComponent(JSON.stringify(o));

export function PruvodceZapojenim({ t, ts, tb }: { t: Texts; ts: Texts; tb: Texts }) {
  const [pohled, setPohled] = useState<"obrazek" | "blok">("obrazek");
  const [tisk, setTisk] = useState(0);
  // Bez odkazu se zadáním převezme výsledky předchozích kroků cesty (baterie, panely, měnič).
  const [s, set, prevzato, aktivni, zdroj] = useStavVUrl<Stav>(VYCHOZI, (c) => ({
    u: c.u,
    ah: cele(c.ahMam ?? c.ahPotreba),
    ...(c.wp ? { sol: true, wp: cele(c.wp) } : {}),
    ...(c.ba ? { boo: true, ba: cele(c.ba) } : {}),
    ...(c.zatez230 ? { men: true, mw: cele(c.zatez230) } : {}),
    ...(ctiVybavu()?.v.p.length ? { vb: ctiVybavu()!.v } : {}),
  }));
  const napeti = s.u === 24 ? 24 : 12;
  // Starý odkaz s pevnou nabídkou (sp) → společné vybavení; jinak platí vb.
  useEffect(() => {
    if (Array.isArray(s.sp) && JSON.stringify(s.sp) !== JSON.stringify(VYCHOZI.sp)) set({ vb: zeStareNabidky(s.sp), sp: VYCHOZI.sp });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.sp]);
  const vb = platnaVybava(s.vb);
  useEffect(() => {
    if (JSON.stringify(s.vb) !== JSON.stringify(VYCHOZI.vb)) ulozVybavu(vb, { u: s.u, ah: cislo(s.ah), wp: s.sol ? cislo(s.wp) : 0, ba: s.boo ? cislo(s.ba) : 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vb)]);
  const nazevR = (r: PolozkaVybavy) => nazevRadku(t, r);
  const vyb = useMemo(() => {
    const { polozky, indexy } = doZapojeni(vb, typRadku, nazevR);
    return { vysl: vybaveni({ napeti: (s.u === 24 ? 24 : 12) as 12 | 24, polozky }), indexy };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vb), s.u]);
  /** Název okruhu: vlastní, „Zásuvky“, nebo členové (počet × název). */
  const nazevOkruhu = (id: string) => {
    const vlastni = vb.ok.find((o) => o.id === id)?.n;
    if (vlastni) return vlastni;
    if (id === OKRUH_ZASUVKY) return t["vy.okruhZasuvky"] ?? id;
    // Okruh volby schématu (běh a start topení, vařič): název oblasti.
    if (id === "topeni") return t["vy.oblast.to"] ?? id;
    if (id === "varic") return t["vy.oblast.va"] ?? id;
    const clenove = vb.p.filter((r) => !r.ac && (r.okr ?? r.id) === id);
    return clenove.map((r) => `${Number(r.ks) > 1 ? `${r.ks}× ` : ""}${nazevR(r)}`).join(", ") || id;
  };
  const okruhy = vyb.vysl.stav === "ok" ? vyb.vysl.okruhy : [];
  const vybrane: SpotrebicZapojeni[] = okruhy.map((o) => ({
    id: o.id,
    typ: o.typ,
    nazev: fill(t["k.okruh"], { n: nazevOkruhu(o.id), w: fmt(o.prikonW, o.prikonW % 1 ? 1 : 0) }),
    prikonW: o.prikonW,
    ubytekProc: o.ubytekProc,
    rezimy: o.rezimy,
    ...(o.vyrobce ? { vyrobce: o.vyrobce } : {}),
  }));
  const menic230 = vyb.vysl.stav === "ok" ? vyb.vysl.menic230 : null;
  const chybaVybavy = vyb.vysl.stav === "chyba" ? vyb.vysl : null;
  const radekChyby = chybaVybavy ? vb.p[vyb.indexy[Number(/\[(\d+)\]/.exec(chybaVybavy.pole)?.[1] ?? -1)] ?? -1] : undefined;
  const menicAuto = !s.men && menic230 !== null;
  // První spotřebič 230 V: měnič se zapne s navrženým výkonem (zaškrtávátko odpovídá schématu).
  const bylMenic230 = useRef(menic230 !== null);
  useEffect(() => {
    if (menic230 && !bylMenic230.current && !s.men) set({ men: true, mw: String(Math.ceil(menic230.trvalyVykonW)) });
    bylMenic230.current = menic230 !== null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menic230 !== null]);
  const delky: Record<string, number> = {};
  for (const [id, raw] of Object.entries(s.d ?? {})) {
    const n = cislo(raw);
    if (Number.isFinite(n)) delky[id] = n;
  }

  const vstup = {
    napeti: napeti as 12 | 24,
    baterieAh: cislo(s.ah),
    solarWp: s.sol ? cislo(s.wp) : 0,
    boosterA: s.boo ? cislo(s.ba) : 0,
    nabijeckaA: s.nab ? cislo(s.na) : 0,
    napetiVozu: (s.boo && s.uv === 24 ? 24 : s.boo ? 12 : napeti) as 12 | 24,
    privodNaPojistky: true,
    uplne: true,
    ...(s.bms.trim() ? { maxProudBmsA: cislo(s.bms) } : {}),
    ...(s.mx.trim() ? { maxNabijeciA: cislo(s.mx) } : {}),
    menicW: s.men ? cislo(s.mw) : menic230 ? Math.ceil(menic230.trvalyVykonW) : 0,
    spotrebice: vybrane,
    delky,
  };
  const z = useMemo(() => {
    const nazvy: Record<string, string> = {
      panel: fill(t["k.panel"], { wp: fmt(vstup.solarWp, 0) }),
      startovaci: t["k.startovaci"] ?? "",
      booster: fill(t["k.booster"], { a: fmt(vstup.boosterA, 0) }),
      sit: t[s.zdroj230 === "centrala" ? "k.sitCentrala" : s.zdroj230 === "obe" ? "k.sitObe" : "k.sit"] ?? "",
      nabijecka: fill(t["k.nabijecka"], { a: fmt(vstup.nabijeckaA, 0) }),
      baterie: s.nb === 2 ? fill(t["k.baterie2"], { ah: fmt(vstup.baterieAh / 2, 0), u: String(napeti) }) : fill(t["k.baterie"], { ah: fmt(vstup.baterieAh, 0), u: String(napeti) }),
      rozvod: t["k.rozvod"] ?? "",
      menic: fill(t["k.menic"], { w: fmt(vstup.menicW, 0) }),
      projekt: t["k.projekt"] ?? "",
      sbernice: t["k.sbernice"] ?? "",
      zasuvky230: t["k.zasuvky230"] ?? "",
    };
    const v = navrhZapojeni({ ...vstup, nazvy });
    if (v.stav !== "ok") return v;
    // Název regulátoru až z výsledku enginu (velikost z řady).
    const komponenty = v.projekt.komponenty.map((c) => (c.id === "regulator" ? { ...c, nazev: fill(t["k.regulator"], { a: fmt(v.regulatorA ?? 0, 0) }) } : c));
    return { ...v, projekt: { ...v.projekt, komponenty } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(vstup), t, s.nb, s.zdroj230]);
  const kabely = useMemo(() => (z.stav === "ok" ? navrhSchematu(z.projekt) : []), [z]);
  // Nabíječe pro nastavení LiFePO4 a další kroky cesty (jen když uživatel něco zadal).
  useUlozDoCesty(
    {
      u: napeti,
      ahMam: cislo(s.ah),
      ...(s.sol ? { wp: cislo(s.wp) } : {}),
      ...(s.boo ? { ba: cislo(s.ba) } : {}),
      ...(z.stav === "ok" && z.regulatorA !== null ? { regA: z.regulatorA } : {}),
      ...(s.nab ? { nabA: cislo(s.na) } : {}),
    },
    aktivni,
  );
  // Schéma ke kontrole: automatický kontrolní seznam z enginu (vlna 1, KALKULACKY_ALFA.md kap. N).
  const kontrola = useMemo(
    () => kontrolaZapojeni({ ...vstup, pocetBaterii: s.nb === 2 ? 2 : 1 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(vstup), s.nb],
  );

  const nazev = (id: string) => (z.stav === "ok" ? (z.projekt.komponenty.find((c) => c.id === id)?.nazev ?? id) : id);
  const vychoziDelka = (id: string) =>
    (z.stav === "ok" ? z.projekt.kabely.find((x) => x.id === id)?.delkaM : undefined) ?? VYCHOZI_DELKY[id] ?? VYCHOZI_DELKA_SPOTREBICE;
  const nastavDelku = (id: string, raw: string) => set({ d: { ...s.d, [id]: raw } });

  // Nákupní seznam: metry kabelu podle průřezu (plus i mínus) a pojistky podle hodnoty – jen součty výsledků enginu.
  const metry = new Map<number, number>();
  const pojistky = new Map<number, number>();
  let pocetKabelu = 0;
  for (const k of kabely) {
    if (k.vysledek === null || k.vysledek.stav !== "ok") continue;
    const d = z.stav === "ok" ? (z.projekt.kabely.find((x) => x.id === k.id)?.delkaM ?? 0) : 0;
    metry.set(k.vysledek.prurez, (metry.get(k.vysledek.prurez) ?? 0) + 2 * d);
    // Booster má pojistku na obou koncích, hlavní vedení jistí hlavní pojistka (je v komponentách zvlášť).
    const kusu = k.pojistkaU === "obe" ? 2 : k.pojistkaU === "zadna" ? 0 : 1;
    if (kusu > 0) pojistky.set(k.vysledek.pojistka, (pojistky.get(k.vysledek.pojistka) ?? 0) + kusu);
    pocetKabelu++;
  }
  // Pojistky okruhů spotřebičů patří do pojistkové skříňky, ostatní (nabíjení, měnič, booster) do samostatných držáků.
  const pojistkySkrin = new Map<number, number>();
  const pojistkyDrzaky = new Map<number, number>();
  let pocetDrzaku = 0;
  for (const k of kabely) {
    if (k.vysledek?.stav !== "ok" || k.pojistkaU === "zadna") continue;
    const kusu = k.pojistkaU === "obe" ? 2 : 1;
    const cil = k.od === "rozvod" ? pojistkySkrin : pojistkyDrzaky;
    cil.set(k.vysledek.pojistka, (cil.get(k.vysledek.pojistka) ?? 0) + kusu);
    if (k.od !== "rozvod") pocetDrzaku += kusu;
  }
  const serad = (m: Map<number, number>) => [...m.entries()].sort((a, b) => a[0] - b[0]);

  const prurezOdkaz = (id: string, vyrobce?: string) => {
    const k = kabely.find((x) => x.id === id);
    const p = z.stav === "ok" ? z.projekt.kabely.find((x) => x.id === id) : undefined;
    if (!k || !p || k.proudA === null || p.delkaM === undefined) return null;
    const q = new URLSearchParams({ u: String(napeti), r: "I", v: fmt(k.proudA, 1).replace(NBSP, ""), l: String(p.delkaM), d: String(p.ubytekProc ?? 3), z: "2", p: "n" });
    if (vyrobce) q.set("y", vyrobce);
    return `/cs/kalkulacka-prurezu/?${q.toString()}`;
  };
  // Kabely, u kterých výrobci obvykle chtějí silnější průřez než výpočet z příkonu (karty K-VYROBCE):
  // odkaz do kalkulačky průřezu s typickým modelem. Měnič: nejbližší vyšší model Victron podle výkonu.
  const menicModel =
    napeti === 12
      ? doporuceniVyrobcu.polozky
          .filter((x) => x.skupina === "menic" && x.id.startsWith("victron") && x.tabulky["12"])
          .sort((x, y) => x.navrh.hodnota - y.navrh.hodnota)
          .find((x) => x.navrh.hodnota >= vstup.menicW)?.id
      : undefined;
  const kontrolyVyrobce = [
    { kabel: "sbernice-menic", vyrobce: menicModel, text: t["vyr.menic"] },
    { kabel: "booster-sbernice", vyrobce: napeti === 12 && vstup.napetiVozu === 12 && s.ba === "30" ? "victron-orion-12-12-30" : undefined, text: t["vyr.booster"] },
  ]
    .filter((x) => x.vyrobce && kabely.some((k) => k.id === x.kabel))
    .map((x) => ({ ...x, href: prurezOdkaz(x.kabel, x.vyrobce) }))
    .filter((x) => x.href !== null);

  const kalkOdkazy = [
    { href: `/cs/kalkulacka-sobestacnosti/?s=${kod({ sr: "s", u: napeti, ah: s.ah, wp: s.sol ? s.wp : "0", ...(s.boo ? { ja: s.ba, jh: "1" } : {}), vb })}&z=zapojeni`, text: t["vy.promitnout"], ikona: IconSun },
    { href: `/cs/kalkulacka-baterie/?s=${kod({ u: napeti, ah: s.ah })}`, text: t["kalk.baterie"], ikona: IconBattery },
    ...(s.boo ? [{ href: `/cs/kalkulacka-boosteru/?s=${kod({ u: napeti, a: s.ba, ah: s.ah, zn: true })}`, text: t["kalk.booster"], ikona: IconBolt }] : []),
    ...(s.men ? [{ href: `/cs/kalkulacka-menice/?s=${kod({ u: napeti, r: [{ n: t["kalk.menicRadek"], w: s.mw, r: "1", sou: true }] })}`, text: t["kalk.menic"], ikona: IconInverter }] : []),
  ];

  const DESETINY = new Set(["proud", "odber", "nabijeni"]);
  const textKontroly = (p: PolozkaKontroly) => {
    const vars: Record<string, string> = {
      kabely: (p.kabely ?? [])
        .map((id) => {
          const k = kabely.find((x) => x.id === id);
          return k ? `${nazev(k.od)} → ${nazev(k.do)}` : id;
        })
        .join(t["kontrola.oddelovac"] ?? ", "),
    };
    for (const [k, x] of Object.entries(p.hodnoty ?? {})) vars[k] = fmt(x, DESETINY.has(k) ? 1 : 0);
    return fill(t[`kontrola.${p.kod}.${p.druh}`] ?? t[`kontrola.${p.kod}`], vars);
  };
  const DRUHY: DruhKontroly[] = ["blok", "varovani", "ok", "info"];
  // Stav vždy barvou, ikonou a slovem (zadání designu, kap. 2).
  const IKONA_DRUHU = { blok: IconBlock, varovani: IconWarn, ok: IconOk, info: IconInfo } as const;
  const seznamKontrol =
    kontrola.stav === "ok" ? (
      <ul className="kontroly">
        {kontrola.polozky.map((p, i) => {
          const Ikona = IKONA_DRUHU[p.druh];
          return (
          <li key={`${p.kod}-${i}`} className={`kontrola kontrola--${p.druh}`}>
            <span className="kontrola__druh">
              <Ikona className="cx-icon" />
              {t[`kontrola.druh.${p.druh}`]}
            </span>
            <span className="kontrola__text">{textKontroly(p)}</span>
          </li>
          );
        })}
      </ul>
    ) : null;

  const aktivniSestava = SESTAVY.find((x) => Object.entries(x.stav).every(([k, v]) => k === "sp" || JSON.stringify(s[k as keyof Stav]) === JSON.stringify(v)))?.id ?? null;

  return (
    <div className="zap">
      <Prevzato t={t} ukaz={prevzato} text={zdroj === "sobestacnost" ? fill(t["vy.prevzatoSobestacnost"], { n: String(vb.p.length) }) : undefined} />
      <ExamplePicker
        title={t["sestavy.h"]}
        hint={t["sestavy.hint"]}
        items={SESTAVY.map((x) => ({ id: x.id, label: t[`sestavy.${x.id}`] ?? x.id, description: t[`sestavy.${x.id}Popis`], icon: <x.ikona className="cx-icon" /> }))}
        activeId={aktivniSestava}
        onSelect={(id) => {
          const x = SESTAVY.find((y) => y.id === id);
          if (x) set({ ...VYCHOZI, ...x.stav, vb: zeStareNabidky(x.stav.sp ?? VYCHOZI.sp), sp: VYCHOZI.sp, d: {} });
        }}
      />

      <div className="zap-kroky">
        <section className="zap-krok" aria-labelledby="zap-k1">
          <h2 id="zap-k1">
            <span className="zap-cislo">1</span> {t["k1.h"]}
          </h2>
          <SegmentedControl
            legend={t["napeti"]}
            value={String(napeti) as "12" | "24"}
            onChange={(x) => set({ u: Number(x) })}
            options={[
              { value: "12", label: `12${NBSP}V`, sub: t["napeti12"] },
              { value: "24", label: `24${NBSP}V`, sub: t["napeti24"] },
            ]}
          />
          <CisloPosuvnik t={t} chyba={t["rozsah"]!} label={t["baterie"]!} unit="Ah" value={s.ah} onChange={(ah) => set({ ah })} od={50} do={400} krok={10} min={10} max={2000} hint={<Odkazy text={t["baterieHint"]} aktualni="/cs/zapojeni/" />} />
          <Cislo label={t["bms"]} unit="A" value={s.bms} onChange={(bms) => set({ bms })} min={1} max={1000} chyba={t["rozsah"]!} hint={t["bmsHint"]} />
          <SegmentedControl
            legend={t["nb"]}
            hint={t["nbHint"]}
            value={String(s.nb === 2 ? 2 : 1) as "1" | "2"}
            onChange={(x) => set({ nb: Number(x) })}
            options={[
              { value: "1", label: t["nb1"] },
              { value: "2", label: t["nb2"] },
            ]}
          />
          <Cislo label={t["mx"]} unit="A" value={s.mx} onChange={(mx) => set({ mx })} min={1} max={1000} chyba={t["rozsah"]!} hint={t["mxHint"]} />
        </section>

        <section className="zap-krok" aria-labelledby="zap-k2">
          <h2 id="zap-k2">
            <span className="zap-cislo">2</span> {t["k2.h"]}
          </h2>
          <p className="cx-hint">{t["k2.hint"]}</p>
          <label className="kalk-check">
            <input type="checkbox" checked={s.sol} onChange={(e) => set({ sol: e.target.checked })} />
            <span>{t["solar"]}</span>
          </label>
          {s.sol ? <CisloPosuvnik t={t} chyba={t["rozsah"]!} label={t["solarWp"]!} unit="Wp" value={s.wp} onChange={(wp) => set({ wp })} od={50} do={800} krok={50} min={10} max={3000} /> : null}
          <label className="kalk-check">
            <input type="checkbox" checked={s.boo} onChange={(e) => set({ boo: e.target.checked })} />
            <span>{t["booster"]}</span>
          </label>
          {s.boo ? <CisloPosuvnik t={t} chyba={t["rozsah"]!} label={t["boosterA"]!} unit="A" value={s.ba} onChange={(ba) => set({ ba })} od={10} do={60} krok={5} min={5} max={100} hint={t["boosterHint"]} /> : null}
          {s.boo ? (
            <SegmentedControl
              legend={t["vuz"]}
              value={String(s.uv === 24 ? 24 : 12) as "12" | "24"}
              onChange={(x) => set({ uv: Number(x) })}
              options={[
                { value: "12", label: `12${NBSP}V`, sub: t["vuz12"] },
                { value: "24", label: `24${NBSP}V`, sub: t["vuz24"] },
              ]}
            />
          ) : null}
          <label className="kalk-check">
            <input type="checkbox" checked={s.nab} onChange={(e) => set({ nab: e.target.checked })} />
            <span>{t["nabijecka"]}</span>
          </label>
          {s.nab ? (
            <SegmentedControl
              legend={t["zdroj230"]}
              value={(s.zdroj230 === "centrala" || s.zdroj230 === "obe" ? s.zdroj230 : "kemp") as "kemp" | "centrala" | "obe"}
              onChange={(x) => set({ zdroj230: x })}
              options={[
                { value: "kemp", label: t["zdroj230.kemp"] },
                { value: "centrala", label: t["zdroj230.centrala"] },
                { value: "obe", label: t["zdroj230.obe"] },
              ]}
            />
          ) : null}
          {s.nab ? <CisloPosuvnik t={t} chyba={t["rozsah"]!} label={t["nabijeckaA"]!} unit="A" value={s.na} onChange={(na) => set({ na })} od={5} do={60} krok={5} min={2} max={100} /> : null}
        </section>

        <section className="zap-krok" aria-labelledby="zap-k3">
          <h2 id="zap-k3">
            <span className="zap-cislo">3</span> {t["k3.h"]}
          </h2>
          <VybavaVozu
            t={t}
            kontext="zapojeni"
            napeti={napeti as 12 | 24}
            sezona="leto"
            vybava={vb}
            onChange={(x) => set({ vb: x })}
            okruhy={okruhy.map((o) => ({ id: o.id, nazev: nazevOkruhu(o.id) }))}
          />
          {chybaVybavy ? (
            <Notice kind="block" word={t["blok"]}>
              <p>{fill(t["vy.chyba"], { n: radekChyby ? nazevR(radekChyby) : chybaVybavy.pole })}</p>
            </Notice>
          ) : null}
          {okruhy.length > MAX_OKRUHU ? (
            <Notice kind="warn" word={t["pozor"]}>
              <p>{t["vy.nad16"]}</p>
            </Notice>
          ) : null}
          {(() => {
            // Chytrý návrh: světla ve víc okruzích → jeden okruh.
            const svetla = vb.p.filter((r) => !r.ac && zKatalogu(r.k)?.vybava?.navrhOkruhu === "svetla");
            const ruzne = new Set(svetla.map((r) => r.okr ?? r.id));
            if (svetla.length < 2 || ruzne.size < 2) return null;
            const cil = svetla[0]!.okr ?? svetla[0]!.id;
            return (
              <div className="zap-navrh-okruhu">
                <p>{fill(t["vy.navrhSloucit"], { n: String(ruzne.size) })}</p>
                <Button variant="secondary" onClick={() => set({ vb: { ...vb, p: vb.p.map((r) => (svetla.includes(r) ? { ...r, okr: cil } : r)) } })}>
                  {t["vy.sloucit"]}
                </Button>
              </div>
            );
          })()}
          {menic230 ? (
            <div className="zap-menic230">
              <h3>{t["vy.menicH"]}</h3>
              <p>
                {fill(t["vy.menicNavrh"], { w: fmt(menic230.trvalyVykonW, 0), spicka: fmt(menic230.spickaW, 0) })}
                {` ${t[menicAuto ? "vy.menicAuto" : "vy.menicKoupit"]}`}
              </p>
              {s.men && Math.abs(cislo(s.mw) - Math.ceil(menic230.trvalyVykonW)) > 0.5 ? (
                <Button variant="secondary" onClick={() => set({ men: true, mw: String(Math.ceil(menic230.trvalyVykonW)) })}>
                  {fill(t["vy.menicPouzit"], { w: fmt(Math.ceil(menic230.trvalyVykonW), 0) })}
                </Button>
              ) : null}
            </div>
          ) : null}
          <label className="kalk-check">
            <input type="checkbox" checked={s.men} onChange={(e) => set({ men: e.target.checked })} />
            <span>{t["menic"]}</span>
          </label>
          {s.men ? <CisloPosuvnik t={t} chyba={t["rozsah"]!} label={t["menicW"]!} unit="W" value={s.mw} onChange={(mw) => set({ mw })} od={300} do={3000} krok={100} min={50} max={5000} hint={t["menicHint"]} /> : null}
        </section>
      </div>

      {z.stav === "ok" ? (
        <>
          <section className="zap-vysledek" aria-labelledby="zap-k4">
            <h2 id="zap-k4">
              <span className="zap-cislo">4</span> {t["k4.h"]}
            </h2>
            <p className="cx-muted">{t["k4.lead"]}</p>
            <SegmentedControl
              legend={t["pohled"]}
              value={pohled}
              onChange={setPohled}
              options={[
                { value: "obrazek", label: t["pohled.obrazek"], sub: t["pohled.obrazekSub"] },
                { value: "blok", label: t["pohled.blok"], sub: t["pohled.blokSub"] },
              ]}
            />
            {pohled === "obrazek" ? (
              <ZiveSchema key={z.projekt.kabely.map((k) => k.id).join()} t={ts} projekt={z.projekt} vychozi={null} />
            ) : (
              <BlokoveSchema
                t={tb}
                projekt={z.projekt}
                kabely={kabely}
                tiskPozadavek={tisk}
                poTisku={() => setTisk(0)}
                priloha={
                  seznamKontrol ? (
                    <section className="kontroly-priloha" aria-label={t["kontrola.priloha.h"]}>
                      <h2>{t["kontrola.priloha.h"]}</h2>
                      {seznamKontrol}
                    </section>
                  ) : null
                }
              />
            )}
          </section>

          {okruhy.length > 0 ? (
            <section className="zap-skrin" aria-labelledby="zap-skrin-h">
              <h2 id="zap-skrin-h">{t["vy.skrinH"]}</h2>
              <FuseBox
                label={t["vy.skrinH"] ?? ""}
                countText={fill(t["vy.okruhy"], { n: String(okruhy.length) })}
                capacity={MAX_OKRUHU}
                emptyText={t["vy.volno"] ?? ""}
                slots={okruhy.map((o) => {
                  const k = kabely.find((x) => x.id === `rozvod-${o.id}`);
                  const ok = k?.vysledek?.stav === "ok" ? k.vysledek : null;
                  const I = ikonaPodleKlice(o.typ === "okruh" ? "Fuse" : o.typ);
                  return {
                    id: o.id,
                    title: nazevOkruhu(o.id),
                    valueText: ok ? `${fmt(ok.pojistka, ok.pojistka % 1 ? 1 : 0)}${NBSP}A` : "–",
                    icon: <I className="cx-icon" />,
                    description: ok
                      ? fill(t["vy.slotPopis"], { n: nazevOkruhu(o.id), a: fmt(ok.pojistka, ok.pojistka % 1 ? 1 : 0), p: fmt(ok.prurez, 2), w: fmt(o.prikonW, o.prikonW % 1 ? 1 : 0) })
                      : nazevOkruhu(o.id),
                  };
                })}
              />
              <p className="cx-hint">{t["vy.skrinHint"]}</p>
            </section>
          ) : null}

          {kontrola.stav === "ok" ? (
            <section className="kontroly-sekce" aria-labelledby="kontrola-h">
              <h2 id="kontrola-h">{t["kontrola.h"]}</h2>
              <p className="cx-muted">{t["kontrola.lead"]}</p>
              <p className="kontrola__souhrn">
                {DRUHY.filter((d) => kontrola.souhrn[d] > 0).map((d) => (
                  <span key={d} className={`kontrola__pocet kontrola__pocet--${d}`}>
                    {fill(t[`kontrola.souhrn.${d}`], { n: String(kontrola.souhrn[d]) })}
                  </span>
                ))}
              </p>
              {seznamKontrol}
              <div className="cx-btns">
                <Button
                  variant="primary"
                  onClick={() => {
                    setPohled("blok");
                    setTisk((x) => x + 1);
                  }}
                >
                  {t["kontrola.tisk"]}
                </Button>
              </div>
              <p className="cx-hint">{t[kontrola.souhrn.blok > 0 ? "kontrola.tiskBlok" : "kontrola.tiskHint"]}</p>
            </section>
          ) : null}

          <section className="zap-tabulka" aria-labelledby="zap-kabely">
            <h2 id="zap-kabely">{t["kabely.h"]}</h2>
            <p className="cx-hint">{t["kabely.hint"]}</p>
            <div className="zap-tabulka__ram" role="region" aria-labelledby="zap-kabely" tabIndex={0}>
              <table className="zap-tab">
                <thead>
                  <tr>
                    <th scope="col">{t["kabely.trasa"]}</th>
                    <th scope="col">{t["kabely.proud"]}</th>
                    <th scope="col">{t["kabely.delka"]}</th>
                    <th scope="col">{t["kabely.prurez"]}</th>
                    <th scope="col">{t["kabely.pojistka"]}</th>
                  </tr>
                </thead>
                <tbody>
                  {kabely.map((k) => {
                    const ok = k.vysledek?.stav === "ok" ? k.vysledek : null;
                    const odkaz = prurezOdkaz(k.id);
                    return (
                      <tr key={k.id}>
                        <th scope="row">
                          {nazev(k.od)} → {nazev(k.do)}
                        </th>
                        <td className="cx-num" data-label={t["kabely.proud"]}>{k.proudA === null ? "–" : `${fmt(k.proudA, 1)}${NBSP}A`}</td>
                        <td data-label={t["kabely.delka"]}>
                          {k.vysledek === null ? (
                            "–"
                          ) : (
                            <span className="zap-delka">
                              <input
                                type="text"
                                inputMode="decimal"
                                aria-label={fill(t["kabely.delkaAria"], { od: nazev(k.od), do: nazev(k.do) })}
                                value={s.d[k.id] ?? fmt(vychoziDelka(k.id), 1)}
                                onChange={(e) => nastavDelku(k.id, e.target.value)}
                              />
                              <span aria-hidden="true">m</span>
                            </span>
                          )}
                        </td>
                        <td className="cx-num" data-label={t["kabely.prurez"]}>
                          {k.vysledek === null ? (
                            <span className="cx-muted">{t[k.druh === "ac" ? "kabely.ac" : "kabely.solar"]}</span>
                          ) : ok ? (
                            odkaz ? (
                              <a href={odkaz} title={t["kabely.detail"]}>
                                {fmt(ok.prurez, 2)}
                                {NBSP}mm²
                              </a>
                            ) : (
                              `${fmt(ok.prurez, 2)}${NBSP}mm²`
                            )
                          ) : (
                            <strong>{t["kabely.chyba"]}</strong>
                          )}
                        </td>
                        <td className="cx-num" data-label={t["kabely.pojistka"]}>
                          {ok && k.pojistkaU !== "zadna" ? (
                            <>
                              {fmt(ok.pojistka, ok.pojistka % 1 ? 1 : 0)}
                              {NBSP}A
                              <span className="zap-kde">
                                {fill(t[k.pojistkaU === "obe" ? "kabely.kdeObe" : "kabely.kde"], { kde: nazev(k.pojistkaU === "do" ? k.do : k.od) })}
                              </span>
                            </>
                          ) : ok && k.prvky.some((p) => p.typ === "hlavni-pojistka") ? (
                            <span className="zap-kde">{t["kabely.kdeHlavni"]}</span>
                          ) : (
                            "–"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {kontrolyVyrobce.length > 0 ? (
            <section className="zap-vyrobce" aria-labelledby="zap-vyrobce-h">
              <h2 id="zap-vyrobce-h">{t["vyr.h"]}</h2>
              <p>{t["vyr.lead"]}</p>
              <ul className="zap-odkazy">
                {kontrolyVyrobce.map((x) => (
                  <li key={x.kabel}>
                    <a className="zap-odkaz" href={x.href!}>
                      <span>{x.text}</span>
                      <IconArrowRight className="cx-icon zap-odkaz__sipka" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="zap-seznam" aria-labelledby="zap-seznam-h">
            <h2 id="zap-seznam-h">{t["seznam.h"]}</h2>
            <div className="zap-seznam__sloupce">
              <div>
                <h3>{t["seznam.komponenty"]}</h3>
                <ul>
                  {s.nb === 2 ? null : <li>{nazev("baterie")}</li>}
                  {s.nb === 2 ? (
                    <li>
                      <a href="/cs/lekce/dve-baterie-paralelne/">{fill(t["seznam.paralelne2"], { ah: fmt(vstup.baterieAh / 2, 0), u: String(napeti) })}</a>
                    </li>
                  ) : null}
                  {s.sol ? <li>{nazev("panel")}</li> : null}
                  {s.sol && z.regulatorA !== null ? <li>{nazev("regulator")}</li> : null}
                  {s.sol ? <li>{t["seznam.solarKabel"]}</li> : null}
                  {s.boo ? <li>{nazev("booster")}</li> : null}
                  {s.boo ? <li>{t["seznam.boosterD"]}</li> : null}
                  {s.nab ? <li>{nazev("nabijecka")}</li> : null}
                  {s.men ? <li>{fill(t["seznam.menic"], { w: fmt(vstup.menicW, 0) })}</li> : null}
                  {vybrane.length ? <li>{fill(t["seznam.rozvod"], { n: String(vybrane.length) })}</li> : null}
                  <li>
                    <a href="/cs/lekce/pojistka-u-baterie/">
                      {z.hlavniPojistkaA !== null
                        ? fill(t["seznam.hlavniPojistkaA"], { a: fmt(z.hlavniPojistkaA, 0), proud: fmt(z.hlavniProudA, 0) })
                        : fill(t["seznam.hlavniPojistkaNad"], { proud: fmt(z.hlavniProudA, 0) })}
                    </a>
                  </li>
                  <li>{t["seznam.hlavni"]}</li>
                  <li>{t["seznam.bocnik"]}</li>
                  <li>{t["seznam.sbernice"]}</li>
                  {s.sol ? <li>{t["seznam.odpojovac"]}</li> : null}
                  {s.nab ? <li>{t["seznam.chranic"]}</li> : null}
                  {s.men ? <li>{t[s.nab ? "seznam.zasuvkyPrepinac" : "seznam.zasuvky"]}</li> : null}
                </ul>
              </div>
              <div>
                <h3>{t["seznam.kabel"]}</h3>
                <ul>
                  {serad(metry).map(([p, m]) => (
                    <li key={p}>{fill(t["seznam.kabelRadek"], { prurez: fmt(p, 2), m: fmt(m, 1) })}</li>
                  ))}
                </ul>
                <p className="cx-hint">{t["seznam.rezerva"]}</p>
              </div>
              <div>
                <h3>{t["seznam.pojistky"]}</h3>
                {(
                  [
                    ["seznam.vSkrini", pojistkySkrin],
                    ["seznam.vDrzacich", pojistkyDrzaky],
                  ] as const
                ).map(([nadpis, m]) =>
                  m.size ? (
                    <div key={nadpis}>
                      <p className="zap-podnadpis">{t[nadpis]}</p>
                      <ul>
                        {serad(m).map(([a, n]) => (
                          <li key={a}>
                            {fill(t["seznam.pojistkaRadek"], { a: fmt(a, a % 1 ? 1 : 0), n: String(n) })}
                            {", "}
                            {t[a <= 30 ? "seznam.rodinaNozova" : a <= 125 ? "seznam.rodinaMidi" : "seznam.rodinaMega"]}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null,
                )}
                <ul>
                  <li>{fill(t["seznam.drzaky"], { n: String(pocetDrzaku) })}</li>
                  <li>{fill(t["seznam.oka"], { n: String(4 * pocetKabelu) })}</li>
                </ul>
                <p className="cx-hint">{t["seznam.pojistkyHint"]}</p>
              </div>
            </div>
            <p className="cx-hint">{t["seznam.podklad"]}</p>
            <div className="cx-btns">
              <Button
                variant="secondary"
                onClick={() => {
                  // Tisk jen nákupního seznamu (tiskový styl platí jen s tímto příznakem, blokové schéma má vlastní).
                  document.body.setAttribute("data-tisk-seznam", "");
                  const konec = () => {
                    document.body.removeAttribute("data-tisk-seznam");
                    window.removeEventListener("afterprint", konec);
                  };
                  window.addEventListener("afterprint", konec);
                  window.print();
                }}
              >
                {t["seznam.tisk"]}
              </Button>
            </div>
          </section>

          <section className="zap-slovnik" aria-labelledby="zap-slovnik-h">
            <h2 id="zap-slovnik-h">{t["slovnik.h"]}</h2>
            <dl>
              {["lifepo4", "bms", "wp", "mppt", "booster", "mm2", "pojistka", "classT"].map((k) => (
                <div key={k}>
                  <dt>{t[`slovnik.${k}`]}</dt>
                  <dd>{t[`slovnik.${k}Text`]}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="zap-dal" aria-labelledby="zap-dal-h">
            <h2 id="zap-dal-h">{t["dal.h"]}</h2>
            <p className="cx-muted">{t["dal.lead"]}</p>
            <ul className="zap-odkazy">
              {kalkOdkazy.map((o) => (
                <li key={o.href}>
                  <a className="zap-odkaz" href={o.href}>
                    <o.ikona className="cx-icon" />
                    <span>{o.text}</span>
                    <IconArrowRight className="cx-icon zap-odkaz__sipka" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <Sdileni t={t} />
        </>
      ) : (
        <Notice kind="block" word={t["blok"]}>
          <p>{fill(t["chybaVstupu"], { pole: t[`pole.${z.pole.split(/[.[]/)[0]}`] ?? z.pole })}</p>
        </Notice>
      )}
    </div>
  );
}
