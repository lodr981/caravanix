// Plánovač vody (docs/KALKULACKY_ALFA.md, kapitola R a doplněk R; docs/design/STAVBA.md, oddíly 2 a 4.1).
// Počítá engine planVody; komponenta jen skládá zadání, displej, průběh po dnech (WaterDays), rozpad a kontroly.
// Výchozí spotřebu nevymýšlí: začíná prvním příkladem z content/cs/voda.json („upravte podle sebe“).
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { HUSTOTA_VODY_KG_L, planVody, type KodVody, type PolozkaVody, type VstupVody } from "@caravanix/engine";
import {
  ExamplePicker,
  FoldSection,
  IconArrowRight,
  IconBlock,
  IconDrop,
  IconGreyWater,
  IconInfo,
  IconOk,
  IconPump,
  IconShower,
  IconToilet,
  IconWarn,
  ResultCard,
  ResultDock,
  SegmentBar,
  SegmentedControl,
  Slider,
  Stepper,
  WaterDays,
  formatDecimal,
  type SegmentPart,
  type WaterTank,
} from "@caravanix/ui";
import { ChybaVstupu, CisloPosuvnik, Hlaska, NBSP, Sdileni, cislo, dnu, fill, fmt, stavZPrikladu, useStavVUrl, useUlozDoCesty, type Priklad, type Texts } from "./spolecne.tsx";
import { ctiVybavu, ulozVybavu, type PolozkaVybavy } from "../vybava/stav.ts";
import "../Kontroly.css";
import "./KalkVoda.css";

// Stav vždy barvou, ikonou a slovem (zadání designu, kap. 2). Příklady jako čipy jen s názvem (STAVBA.md, oddíl 2).
const IKONA_DRUHU = { blok: IconBlock, varovani: IconWarn, ok: IconOk, info: IconInfo } as const;

/** Tvar zadání (krátké klíče kvůli adrese ?s=). Hodnoty dává vždy příklad, tady jsou jen typy. */
const TVAR = {
  os: 1,
  dn: 1,
  /** Pojedu v mrazu: jen tip k zamrzání nádrží a ventilů (S10), do výpočtu nevstupuje. */
  mr: false as boolean,
  /** Spotřeba na osobu a den [l]. */
  pi: 0,
  va: 0,
  na: 0,
  my: 0,
  lah: false as boolean,
  /** Sprcha: kolikrát týdně na osobu, minut, průtok [l/min]. */
  st: 0,
  sm: 0,
  sp: 0,
  /** Toaleta: „kazeta“ (splachovací z čisté nádrže) nebo „bez“; spláchnutí na osobu a den, litrů na spláchnutí. */
  wc: "bez",
  ws: 0,
  wl: 0,
  /** Nádrže [l] jako text z pole. */
  ci: "",
  se: "",
  bo: "",
  /** Čerpadlo: „zadne“, „7“, „10“ (katalog), „jine“ (cp l/min, ca A, cu V). */
  ce: "zadne",
  cp: 10,
  ca: 4.6,
  cu: 12 as number,
};
type Stav = typeof TVAR;

// K-VODA-0014 (katalog Shurflo, 12 V): Trail King 7 dává 7,0 l/min a odebírá nejvýš 3,5 A, Trail King 10 dává 10 l/min a nejvýš 4,6 A.
const CERPADLA: Record<string, { prutokLMin: number; proudA: number }> = { "7": { prutokLMin: 7, proudA: 3.5 }, "10": { prutokLMin: 10, proudA: 4.6 } };

const jeCerpadlo = (r: PolozkaVybavy) => r.k === "cerpadlo" || r.k.startsWith("cerpadlo-");
const volitelne = (raw: string) => (raw.trim() === "" ? undefined : cislo(raw));
/** Litry: pod 10 l s jedním desetinným místem. */
const litry = (x: number) => `${fmt(x, x < 10 ? 1 : 0)}${NBSP}l`;
/** Objem z pole (neplatné pole = pomlčka). */
const objem = (raw: string) => {
  const n = cislo(raw);
  return Number.isFinite(n) ? litry(n) : "–";
};

export function KalkVoda({
  t,
  priklady,
  lekce = [],
  hmotnost = false,
}: {
  t: Texts;
  priklady: Priklad[];
  /** Hotové příručky kroku Voda (id a titulek). */
  lekce?: { id: string; titulek: string }[];
  /** Je hotová kalkulačka hmotnosti a náprav (odkaz „Do hmotnosti“)? */
  hmotnost?: boolean;
}) {
  const vychozi = useMemo(() => (priklady[0] ? stavZPrikladu(TVAR, priklady[0]) : TVAR), [priklady]);
  const [s, set, , aktivni] = useStavVUrl<Stav>(vychozi);
  const aktivniPriklad = priklady.find((p) => JSON.stringify(stavZPrikladu(TVAR, p)) === JSON.stringify(s))?.id ?? null;

  // Tvary slov: 1 osoba, 2–4 osoby, 5 osob; dny přes dnu() (desetinná čísla „dne“).
  const osob = (n: number) => `${n}${NBSP}${n === 1 ? t["jedn.os1"] : n >= 2 && n <= 4 ? t["jedn.os2"] : t["jedn.os5"]}`;
  const dniText = (n: number) => `${fmt(n, 1)}${NBSP}${dnu(Math.round(n * 10) / 10, t)}`;
  const celeDny = (n: number) => `${n}${NBSP}${dnu(n, t)}`;
  const seznamDnu = (dny: number[]) => {
    const x = dny.map((d) => `${d}.`);
    const text =
      x.length > 6 ? `${x.slice(0, 5).join(", ")} ${t["vd.aDalsi"]}` : x.length > 1 ? `${x.slice(0, -1).join(", ")} ${t["vd.a"]}${NBSP}${x[x.length - 1]}` : (x[0] ?? "");
    return x.length > 6 ? text : `${text}${NBSP}${t["vd.den"]}`;
  };

  // Zadání pro engine. Sprcha se zadává po týdnech, engine chce sprch na osobu a den (převod jednotky ÷ 7).
  const cerpadlo: VstupVody["cerpadlo"] = CERPADLA[s.ce]
    ? { ...CERPADLA[s.ce]!, napeti: 12 }
    : s.ce === "jine"
      ? { prutokLMin: s.cp, proudA: s.ca, napeti: s.cu === 24 ? 24 : 12 }
      : undefined;
  const bojler = volitelne(s.bo);
  const v = planVody({
    osoby: s.os,
    dni: s.dn,
    pitiL: s.pi,
    vareniL: s.va,
    nadobiL: s.na,
    mytiL: s.my,
    pitiZLahvi: s.lah,
    sprcha: { naOsobuDenne: s.st / 7, minut: s.sm, prutokLMin: s.sp },
    wc: s.wc === "kazeta" ? { druh: "kazeta", splachnutiL: s.wl, splachnutiNaOsobuDenne: s.ws } : { druh: "bezVody" },
    nadrze: { cistaL: cislo(s.ci), sedaL: cislo(s.se), ...(bojler !== undefined ? { bojlerL: bojler } : {}) },
    ...(cerpadlo ? { cerpadlo } : {}),
  });
  const ok = v.stav === "ok" ? v : null;

  // Předat dál: objemy pro hmotnost (čistá s bojlerem, šedá) a minuty čerpadla pro vybavení a soběstačnost.
  const [kam, setKam] = useState<string | null>(null);
  useUlozDoCesty(
    ok ? { vodaCistaL: ok.hmotnostCistaKg / HUSTOTA_VODY_KG_L, vodaSedaL: ok.hmotnostSedaKg / HUSTOTA_VODY_KG_L, ...(ok.cerpadloMinDenne !== null ? { cerpadloMin: ok.cerpadloMinDenne } : {}) } : {},
    aktivni || kam !== null,
  );
  useEffect(() => {
    if (kam) location.assign(kam);
  }, [kam]);
  const [maCerpadlo, setMaCerpadlo] = useState(false);
  useEffect(() => setMaCerpadlo(!!ctiVybavu()?.v.p.some(jeCerpadlo)), []);
  const hodinCerpadla = ok?.cerpadloMinDenne != null ? formatDecimal(ok.cerpadloMinDenne / 60, 3).replace(/\s/g, "") : null;
  /** Minuty chodu čerpadla pro laika: celé minuty se správným tvarem (1 minutu, 2–4 minuty, 5 minut). */
  const minut = (x: number) => {
    const n = Math.max(1, Math.round(x));
    return `${n}${NBSP}${t[n === 1 ? "vd.min1" : n >= 2 && n <= 4 ? "vd.min2" : "vd.min5"]}`;
  };
  /** Odkaz Předat dál: nejdřív uloží cestu (i u nezměněného příkladu, uživatel o předání požádal), pak přejde. */
  const predat = (pred?: () => void) => (e: MouseEvent<HTMLAnchorElement>) => {
    pred?.();
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setKam(e.currentTarget.href);
  };
  const doVybavy = () => {
    const x = ctiVybavu();
    if (!x || hodinCerpadla === null || !x.v.p.some(jeCerpadlo)) return;
    ulozVybavu({ ...x.v, p: x.v.p.map((r) => (jeCerpadlo(r) ? { ...r, f: "h" as const, h: hodinCerpadla } : r)) }, x.system);
  };

  // Stav výsledku: varování z enginu, jinak v pořádku (dolití je plán, ne problém).
  const najdi = (k: KodVody) => ok?.polozky.find((p) => p.kod === k);
  const varovani = ok?.polozky.find((p) => p.druh === "varovani");
  const kind: "ok" | "warn" | "block" = !ok ? "block" : varovani ? "warn" : "ok";
  const word = !ok
    ? t["vd.stav.chyba"]
    : varovani
      ? t[`vd.stav.${varovani.kod}`]
      : najdi("CISTA_DOCHAZI")
        ? ok.doliti > 0
          ? fill(t["vd.stav.doliti"], { n: String(ok.doliti) })
          : fill(t["vd.stav.dochazi"], { dni: ok.dniCista === null ? "" : dniText(ok.dniCista) })
        : t["vd.stav.VYSTACI"];

  const dolitiDny = ok ? ok.dnyPrubeh.filter((d) => d.doliti).map((d) => d.den) : [];
  const vylitiDny = ok ? ok.dnyPrubeh.filter((d) => d.vyliti).map((d) => d.den) : [];
  const bezSede = !!najdi("BEZ_SEDE");
  const udalosti = ok
    ? `${dolitiDny.length ? fill(t["vd.dolitiN"], { n: String(dolitiDny.length), dny: seznamDnu(dolitiDny) }) : t["vd.doliti0"]} ${
        bezSede ? t["vd.vylitiBez"] : vylitiDny.length ? fill(t["vd.vylitiN"], { n: String(vylitiDny.length), dny: seznamDnu(vylitiDny) }) : t["vd.vyliti0"]
      }`
    : "";

  const termin = (dny: number[]) => (dny.length ? fill(t["vd.terminDny"], { n: String(dny.length), dny: seznamDnu(dny) }) : t["vd.terminNe"]);
  const terminy = ok ? (
    <>
      <span className="vd-termin">
        <IconDrop className="cx-icon" />
        <span>
          <b>{t["vd.terminDolit"]}</b> {termin(dolitiDny)}
        </span>
      </span>
      <span className="vd-termin">
        <IconGreyWater className="cx-icon" />
        <span>
          <b>{t["vd.terminVylit"]}</b> {bezSede ? t["vd.terminBezSede"] : termin(vylitiDny)}
        </span>
      </span>
    </>
  ) : null;
  const zazimovani = lekce.find((x) => x.id === "zazimovani-vody");

  const text = (p: PolozkaVody) => {
    const h = p.hodnoty ?? {};
    const vars: Record<string, string> = {};
    for (const [k, x] of Object.entries(h)) {
      vars[k] =
        k === "dniSeda" || k === "dniCista" ? dniText(x) : k === "dni" ? celeDny(x) : k === "naOsobu" || k === "seda" ? litry(x) : k === "prutok" ? fmt(x, 1) : fmt(x, 0);
    }
    return fill(t[`vd.k.${p.kod}`], vars);
  };

  const tanks: WaterTank[] = [];
  let parts: SegmentPart[] = [];
  if (ok) {
    const posledni = ok.dnyPrubeh[ok.dnyPrubeh.length - 1];
    tanks.push({
      label: t["vd.wd.cista"]!,
      kind: "clean",
      level: posledni?.cista ?? 0,
      valueText: objem(s.ci),
      detailText: ok.dniCista === null ? t["vd.bezOdberu"] : fill(t["vd.wd.vydrzi"], { dni: dniText(ok.dniCista) }),
      state: dolitiDny.length ? "info" : "ok",
      stateWord: dolitiDny.length ? fill(t["vd.wd.dolit"], { n: String(dolitiDny.length) }) : t["vd.wd.vystaci"]!,
    });
    tanks.push({
      label: t["vd.wd.seda"]!,
      kind: "grey",
      level: posledni?.seda ?? 0,
      valueText: objem(s.se),
      detailText: ok.dniSeda === null ? t["vd.sedaNevznika"] : bezSede ? t["vd.sedaChybi"] : fill(t["vd.wd.plnaZa"], { dni: dniText(ok.dniSeda) }),
      state: bezSede || najdi("SEDA_DRIV") ? "warn" : vylitiDny.length ? "info" : "ok",
      stateWord: bezSede
        ? t["vd.wd.chybi"]!
        : najdi("SEDA_DRIV")
          ? t["vd.wd.plnaDriv"]!
          : vylitiDny.length
            ? fill(t["vd.wd.vylit"], { n: String(vylitiDny.length) })
            : ok.sedaDenneL > 0
              ? t["vd.wd.vystaci"]!
              : t["vd.wd.nepribyva"]!,
    });
    const r = ok.rozpad;
    parts = [
      { label: s.lah ? t["vd.r.pitiLahve"]! : t["vd.r.piti"]!, value: r.piti, valueText: litry(r.piti), fill: "solid" },
      { label: t["vd.r.vareni"]!, value: r.vareni, valueText: litry(r.vareni), fill: "solid" },
      ...(s.wc === "kazeta" ? [{ label: t["vd.r.wc"]!, value: r.wc, valueText: litry(r.wc), fill: "solid" as const }] : []),
      { label: t["vd.r.nadobi"]!, value: r.nadobi, valueText: litry(r.nadobi), fill: "hatch" },
      { label: t["vd.r.myti"]!, value: r.myti, valueText: litry(r.myti), fill: "hatch" },
      { label: t["vd.r.sprcha"]!, value: r.sprcha, valueText: litry(r.sprcha), fill: "hatch" },
    ];
  }
  const pct = (x: number) => fmt(x * 100, 0);

  // Posuvník s tlačítky − / + (krok a jednotka); hodnota je číslo ve stavu.
  const posuvnik = (o: {
    label: string;
    skryte?: string;
    value: number;
    onChange: (x: number) => void;
    min: number;
    max: number;
    krok: number;
    jedn: (x: string) => string;
    note?: ReactNode;
  }) => {
    const desetin = (String(o.krok).split(".")[1] ?? "").length;
    const krok = o.jedn(fmt(o.krok, desetin));
    return (
      <div className="vd-radek">
        <Slider
          label={
            <>
              {o.label}
              {o.skryte ? <span className="cx-visually-hidden"> {o.skryte}</span> : null}
            </>
          }
          value={o.value}
          onChange={o.onChange}
          min={o.min}
          max={o.max}
          step={o.krok}
          formatValue={(x) => o.jedn(fmt(x, desetin))}
          decrement={{ text: `−${NBSP}${fmt(o.krok, desetin)}`, label: fill(t["spol.mene"], { co: o.label, o: krok }) }}
          increment={{ text: `+${NBSP}${fmt(o.krok, desetin)}`, label: fill(t["spol.vice"], { co: o.label, o: krok }) }}
          note={o.note}
        />
      </div>
    );
  };
  const l = (x: string) => `${x}${NBSP}l`;
  const r = { t, chyba: t["spol.rozsah"]! };

  const vysledek = ok ? (
    <ResultCard
      id="vd-vysledek"
      title={t["vd.vysledek"]}
      primary={{
        label: t["vd.cistaVydrzi"],
        value: ok.dniCista === null ? t["vd.bezOdberu"]! : fmt(ok.dniCista, 1),
        unit: ok.dniCista === null ? undefined : dnu(Math.round(ok.dniCista * 10) / 10, t),
      }}
      secondary={[
        {
          label: t["vd.sedaPlna"],
          value: ok.dniSeda === null ? t["vd.sedaNevznika"]! : bezSede ? t["vd.sedaChybi"]! : fmt(ok.dniSeda, 1),
          unit: ok.dniSeda === null || bezSede ? undefined : dnu(Math.round(ok.dniSeda * 10) / 10, t),
        },
        { label: t["vd.zaDen"], value: fmt(ok.cistaDenneL, 0), unit: "l", note: fill(t["vd.zaDenNote"], { l: litry(ok.naOsobuDenneL) }) },
      ]}
      status={{ kind, word }}
      summary={
        <>
          {fill(t[s.lah ? "vd.souhrnLahve" : "vd.souhrn"], { dni: celeDny(s.dn), l: litry(ok.naCestuL) })}
          {terminy}
        </>
      }
    />
  ) : (
    <section className="cx-result" id="vd-vysledek" aria-labelledby="vd-vysledek-title">
      <div className="cx-result__head">
        <h2 className="cx-result__title" id="vd-vysledek-title">
          {t["vd.vysledek"]}
        </h2>
      </div>
      <div aria-live="polite">{v.stav === "chyba" ? <ChybaVstupu t={t} pole={v.pole} /> : null}</div>
    </section>
  );

  // Podpisový prvek: nádrže a pás dnů (WaterDays) a rozpad „Kam voda jde“ jako druhá karta pod displejem.
  const prubeh = ok ? (
    <section className="vd-prubeh" aria-labelledby="vd-h-prubeh">
      <h2 id="vd-h-prubeh" className="vd-prubeh__nadpis">
        {t["vd.wd.title"]}
      </h2>
      <WaterDays
        label={t["vd.wd.label"]!}
        tanks={tanks}
        days={ok.dnyPrubeh.map((d) => ({
          label: String(d.den),
          clean: d.cista,
          grey: d.seda,
          refill: d.doliti,
          empty: d.vyliti,
          description: fill(t["vd.wd.den"], {
            den: String(d.den),
            udalosti: `${d.doliti ? t["vd.wd.udalostDolit"] : ""}${d.vyliti ? t["vd.wd.udalostVylit"] : ""}`,
            c: pct(d.cista),
            s: pct(d.seda),
          }),
        }))}
        keys={{ clean: t["vd.wd.kCista"]!, grey: t["vd.wd.kSeda"]!, refill: t["vd.wd.kDolit"]!, empty: t["vd.wd.kVylit"]! }}
        eventsText={udalosti}
        caption={t["vd.wd.caption"]}
      />
      <div className="vd-kam">
        <h3 className="vd-kam__nadpis">{t["vd.kam"]}</h3>
        <SegmentBar label={fill(t["vd.kamLabel"], { seznam: parts.map((p) => `${p.label} ${p.valueText}`).join(", ") })} parts={parts} />
        <p className="cx-hint">{t["vd.kamHint"]}</p>
      </div>
    </section>
  ) : null;

  const souhrnCerpadla = cerpadlo
    ? fill(t["vd.f.cerpadloSouhrn"], { p: `${fmt(cerpadlo.prutokLMin, 1)}${NBSP}l/min`, a: `${fmt(cerpadlo.proudA, 1)}${NBSP}A` })
    : t["vd.f.cerpadloZadne"];

  // Kdo a jak dlouho (osoby, dny, mráz): na úzkém okně otevřený hned pod výsledkem, od 64 rem nahoře v zadání vedle
  // výsledku (pod lepivým displejem by zapadl). Vykresluje se na obou místech, CSS ukáže jen jedno (druhé je display: none,
  // takže není ve čtečce ani v pořadí fokusu).
  const kdo = (uroven: 2 | 3) => (
    <FoldSection level={uroven} title={t["vd.f.kdo"]} summary={`${osob(s.os)} · ${celeDny(s.dn)}${s.mr ? t["vd.f.kdoMraz"] : ""}`} defaultOpen openWide>
      <div className="vd-dvojice">
        <Stepper label={t["vd.osoby"]} value={s.os} onChange={(os) => set({ os })} min={1} max={12} decLabel={t["vd.osobyMene"]!} incLabel={t["vd.osobyVice"]!} />
        <Stepper label={t["vd.dni"]} value={s.dn} onChange={(dn) => set({ dn })} min={1} max={60} decLabel={t["vd.dniMene"]!} incLabel={t["vd.dniVice"]!} />
      </div>
      <p className="cx-hint">{t["vd.kdoHint"]}</p>
      <label className="kalk-check">
        <input type="checkbox" checked={s.mr} onChange={(e) => set({ mr: e.target.checked })} />
        <span>{t["vd.mraz"]}</span>
      </label>
      {s.mr ? (
        <Hlaska kind="warn" word={t["vd.mrazSlovo"]!}>
          {t["vd.mrazTip"]}
          {zazimovani ? (
            <>
              {" "}
              {t["vd.prirucka"]}: <a href={`/cs/lekce/${zazimovani.id}/`}>{zazimovani.titulek}</a>.
            </>
          ) : null}
        </Hlaska>
      ) : null}
    </FoldSection>
  );

  // Lepivý displej na širokém okně jen tehdy, když pod ním zbude místo na posun obsahu (souhrn se dny dolití a vylití
  // ho prodloužil; přesah okna by zakryl kartu dnů). Měří se při změně výšky displeje i okna.
  const koren = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = koren.current;
    const d = k?.querySelector<HTMLElement>(".vd-displej");
    if (!k || !d || typeof ResizeObserver === "undefined") return;
    const over = () => k.toggleAttribute("data-lepivy", d.offsetHeight + 140 <= window.innerHeight);
    const ro = new ResizeObserver(over);
    ro.observe(d);
    window.addEventListener("resize", over);
    over();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", over);
    };
  }, []);

  return (
    <div className="vd" ref={koren}>
      <ExamplePicker
        compact
        title={t["vd.priklady"]}
        items={priklady.map((p) => ({ id: p.id, label: p.nazev, description: p.popis }))}
        activeId={aktivniPriklad}
        onSelect={(id) => {
          const p = priklady.find((x) => x.id === id);
          if (p) set(stavZPrikladu(TVAR, p));
        }}
      />

      <div className="vd-telo">
        <div className="vd-vysledek">
          <div className="vd-displej">{vysledek}</div>
          {ok ? (
            <div className="vd-sdileni" role="group" aria-label={t["vd.h2poslat"]}>
              <Sdileni
                t={t}
                karta={{
                  title: t["vd.h1"]!,
                  inputs: fill(t["vd.kartaVstupy"], { osoby: osob(s.os), dny: celeDny(s.dn), c: objem(s.ci), s: objem(s.se) }),
                  primary: {
                    label: t["vd.cistaVydrzi"]!,
                    value: ok.dniCista === null ? t["vd.bezOdberu"]! : fmt(ok.dniCista, 1),
                    unit: ok.dniCista === null ? "" : dnu(Math.round(ok.dniCista * 10) / 10, t),
                  },
                  secondary: [{ label: t["vd.zaDen"]!, value: fmt(ok.cistaDenneL, 0), unit: "l" }],
                }}
              />
            </div>
          ) : null}
          <div className="vd-kdo vd-kdo--uzke">{kdo(2)}</div>
          {prubeh}
        </div>

        <div className="vd-dole" id="vd-dole">
          <section className="vd-zadani" aria-labelledby="vd-h-zadani">
            <h2 id="vd-h-zadani" className="vd-zadani__nadpis">
              {t["vd.zadani"]}
            </h2>
            <div className="vd-kdo vd-kdo--siroke">{kdo(3)}</div>

            <FoldSection
              title={t["vd.f.spotreba"]}
              summary={ok ? fill(t["vd.f.spotrebaSouhrn"], { l: litry(ok.naOsobuDenneL) }) : undefined}
              defaultOpen
              openWide
            >
              <p className="cx-hint">{t["vd.spotrebaHint"]}</p>
              <div className="vd-mrizka">
                {posuvnik({ label: t["vd.piti"]!, skryte: t["vd.naOsobuDen"], value: s.pi, onChange: (pi) => set({ pi }), min: 0, max: 10, krok: 0.5, jedn: l })}
                {posuvnik({ label: t["vd.vareni"]!, skryte: t["vd.naOsobuDen"], value: s.va, onChange: (va) => set({ va }), min: 0, max: 10, krok: 0.5, jedn: l })}
                {posuvnik({ label: t["vd.nadobi"]!, skryte: t["vd.naOsobuDen"], value: s.na, onChange: (na) => set({ na }), min: 0, max: 20, krok: 0.5, jedn: l })}
                {posuvnik({ label: t["vd.myti"]!, skryte: t["vd.naOsobuDen"], value: s.my, onChange: (my) => set({ my }), min: 0, max: 30, krok: 0.5, jedn: l })}
              </div>
              <label className="kalk-check">
                <input type="checkbox" checked={s.lah} onChange={(e) => set({ lah: e.target.checked })} />
                <span>{t["vd.lahve"]}</span>
              </label>

              <h4 className="vd-podnadpis">
                <IconShower className="cx-icon" />
                {t["vd.sprcha"]}
              </h4>
              <div className="vd-mrizka">
                {posuvnik({
                  label: t["vd.sprchTydne"]!,
                  value: s.st,
                  onChange: (st) => set({ st }),
                  min: 0,
                  max: 14,
                  krok: 1,
                  jedn: (x) => fill(t["vd.tydne"], { n: x }),
                })}
                {posuvnik({ label: t["vd.sprchMinut"]!, value: s.sm, onChange: (sm) => set({ sm }), min: 0, max: 15, krok: 0.5, jedn: (x) => `${x}${NBSP}min` })}
                {posuvnik({
                  label: t["vd.sprchPrutok"]!,
                  value: s.sp,
                  onChange: (sp) => set({ sp }),
                  min: 0,
                  max: 15,
                  krok: 0.5,
                  jedn: (x) => `${x}${NBSP}l/min`,
                  note: t["vd.sprchaHint"],
                })}
              </div>

              <h4 className="vd-podnadpis">
                <IconToilet className="cx-icon" />
                {t["vd.wc"]}
              </h4>
              <SegmentedControl
                legend={<span className="cx-visually-hidden">{t["vd.wc"]}</span>}
                value={s.wc === "kazeta" ? "kazeta" : "bez"}
                onChange={(wc) => set({ wc })}
                options={[
                  { value: "kazeta", label: t["vd.wcKazeta"], sub: t["vd.wcKazetaSub"] },
                  { value: "bez", label: t["vd.wcBez"], sub: t["vd.wcBezSub"] },
                ]}
              />
              {s.wc === "kazeta" ? (
                <div className="vd-mrizka">
                  {posuvnik({ label: t["vd.wcPocet"]!, value: s.ws, onChange: (ws) => set({ ws }), min: 0, max: 10, krok: 1, jedn: (x) => fill(t["vd.krat"], { n: x }) })}
                  {posuvnik({ label: t["vd.wcLitru"]!, value: s.wl, onChange: (wl) => set({ wl }), min: 0, max: 3, krok: 0.1, jedn: l, note: t["vd.wcHint"] })}
                </div>
              ) : null}
            </FoldSection>

            <FoldSection
              title={t["vd.f.nadrze"]}
              summary={`${fill(t["vd.f.nadrzeSouhrn"], { c: objem(s.ci), s: objem(s.se) })}${bojler ? fill(t["vd.f.nadrzeBojler"], { b: litry(bojler) }) : ""}`}
              openWide
            >
              <div className="vd-mrizka">
                <CisloPosuvnik {...r} label={t["vd.cista"]!} unit="l" value={s.ci} onChange={(ci) => set({ ci })} od={0} do={250} krok={5} min={0} max={1000} />
                <CisloPosuvnik {...r} label={t["vd.seda"]!} unit="l" value={s.se} onChange={(se) => set({ se })} od={0} do={250} krok={5} min={0} max={1000} hint={t["vd.sedaHint"]} />
                <CisloPosuvnik {...r} label={t["vd.bojler"]!} unit="l" value={s.bo} onChange={(bo) => set({ bo })} od={0} do={30} krok={1} min={0} max={100} hint={t["vd.bojlerHint"]} />
              </div>
            </FoldSection>

            <FoldSection title={t["vd.f.cerpadlo"]} summary={souhrnCerpadla} openWide>
              <SegmentedControl
                legend={t["vd.cerpadlo"]}
                value={(["zadne", "7", "10", "jine"].includes(s.ce) ? s.ce : "zadne") as "zadne" | "7" | "10" | "jine"}
                onChange={(ce) => set({ ce })}
                hint={t["vd.cHint"]}
                options={[
                  { value: "zadne", label: t["vd.cZadne"], sub: t["vd.cZadneSub"] },
                  { value: "7", label: t["vd.c7"], sub: t["vd.c7Sub"] },
                  { value: "10", label: t["vd.c10"], sub: t["vd.c10Sub"] },
                  { value: "jine", label: t["vd.cJine"], sub: t["vd.cJineSub"] },
                ]}
              />
              {s.ce === "jine" ? (
                <>
                  <div className="vd-mrizka">
                    {posuvnik({ label: t["vd.cPrutok"]!, value: s.cp, onChange: (cp) => set({ cp }), min: 1, max: 30, krok: 0.5, jedn: (x) => `${x}${NBSP}l/min` })}
                    {posuvnik({ label: t["vd.cProud"]!, value: s.ca, onChange: (ca) => set({ ca }), min: 0.5, max: 15, krok: 0.1, jedn: (x) => `${x}${NBSP}A`, note: t["vd.cProudHint"] })}
                  </div>
                  <SegmentedControl
                    legend={t["vd.cNapeti"]}
                    value={s.cu === 24 ? "24" : "12"}
                    onChange={(x) => set({ cu: Number(x) })}
                    options={[
                      { value: "12", label: `12${NBSP}V` },
                      { value: "24", label: `24${NBSP}V` },
                    ]}
                  />
                </>
              ) : null}
            </FoldSection>
          </section>

          {ok ? (
            <>
              <section className="kontroly-sekce" aria-labelledby="vd-h-kontrola">
                <h2 id="vd-h-kontrola">{t["vd.h2kontrola"]}</h2>
                <ul className="kontroly">
                  {ok.polozky.map((p, i) => {
                    const Ikona = IKONA_DRUHU[p.druh];
                    return (
                      <li key={`${p.kod}-${i}`} className={`kontrola kontrola--${p.druh}`}>
                        <span className="kontrola__druh">
                          <Ikona className="cx-icon" />
                          {t[`vd.druh.${p.druh}`]}
                        </span>
                        <span className="kontrola__text">{text(p)}</span>
                      </li>
                    );
                  })}
                </ul>
                <p className="cx-hint">
                  {t["vd.sedaPravidlo"]}
                  {lekce[0] ? (
                    <>
                      {" "}
                      {t["vd.prirucka"]}: <a href={`/cs/lekce/${lekce[0].id}/`}>{lekce[0].titulek}</a>.
                    </>
                  ) : null}
                </p>
              </section>

              <section className="vd-predat" aria-labelledby="vd-h-predat">
                <h2 id="vd-h-predat">{t["vd.h2predat"]}</h2>
                <p className="cx-hint">{t["vd.predatHint"]}</p>
                <dl className="vd-predat__kg">
                  <div>
                    <dt>{t["vd.kgCista"]}</dt>
                    <dd className="cx-num">{`${fmt(ok.hmotnostCistaKg, 0)}${NBSP}kg`}</dd>
                  </div>
                  <div>
                    <dt>{t["vd.kgSeda"]}</dt>
                    <dd className="cx-num">{`${fmt(ok.hmotnostSedaKg, 0)}${NBSP}kg`}</dd>
                  </div>
                </dl>
                <p className="vd-predat__cerpadlo">
                  <IconPump className="cx-icon" />
                  <span>
                    {ok.cerpadloMinDenne !== null && ok.cerpadloWhDenne !== null && hodinCerpadla !== null
                      ? `${fill(t[ok.cerpadloMinDenne < 0.5 ? "vd.cerpadloBeziMalo" : "vd.cerpadloBezi"], { min: minut(ok.cerpadloMinDenne), wh: fmt(ok.cerpadloWhDenne, 1) })} ${fill(
                          t[maCerpadlo ? "vd.cerpadloVybava" : "vd.cerpadloNeniVybava"],
                          { min: minut(ok.cerpadloMinDenne) },
                        )}`
                      : t["vd.bezCerpadla"]}
                  </span>
                </p>
                <div className="cx-btns vd-predat__odkazy">
                  {hmotnost ? (
                    <a className="cx-btn cx-btn--secondary" href="/cs/hmotnost-a-napravy/" onClick={predat()}>
                      <span>{t["vd.doHmotnosti"]}</span>
                      <IconArrowRight className="cx-icon" />
                    </a>
                  ) : null}
                  <a className="cx-btn cx-btn--secondary" href="/cs/kalkulacka-sobestacnosti/" onClick={predat(doVybavy)}>
                    <span>{t["vd.doSobestacnosti"]}</span>
                    <IconArrowRight className="cx-icon" />
                  </a>
                </div>
              </section>

            </>
          ) : null}
          <p className="cx-hint vd-podklad">
            <IconDrop className="cx-icon" /> {t["vd.podklad"]}
          </p>
        </div>
      </div>

      <ResultDock
        targetId="vd-vysledek"
        scopeId="vd-dole"
        label={t["vd.dock"]!}
        kind={kind}
        word={word}
        value={ok && ok.dniCista !== null ? fill(t["vd.dockHodnota"], { dni: dniText(ok.dniCista) }) : undefined}
        actionLabel={t["vd.ukazat"]!}
        actionAria={t["vd.ukazatAria"]}
      />
    </div>
  );
}
