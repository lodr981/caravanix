// JEN PRO INTERNÍ STYLEGUIDE (/cs/styleguide/#stavba): živé ukázky komponent pro Stavbu (docs/design/STAVBA.md).
// Čísla počítá engine (hmotnostANapravy, kondenzace); vstupy a texty jsou ukázková data ze styleguide.astro.
// Odstraní se spolu se styleguidem. Ikony chodí jako názvy z ICON_SET (ostrůvek dostane jen serializovatelná data).
import { Fragment, useMemo, useState } from "react";
import { hmotnostANapravy, kondenzace, type VstupHmotnosti, type VysledekHmotnosti } from "@caravanix/engine";
import {
  AxleLoadView,
  ExamplePicker,
  FoldSection,
  ICON_SET,
  ItemRow,
  ResultDock,
  Slider,
  Stepper,
  UndoNotice,
  WallSection,
  formatDecimal,
  type AxleReadout,
  type AxleState,
  type WallLayerKind,
} from "@caravanix/ui";

type T = Record<string, string>;
const fill = (s: string | undefined, v: Record<string, string | number> = {}) => (s ?? "").replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
const NB = " ";
const kg = (x: number) => `${formatDecimal(Math.round(x), 0)}${NB}kg`;
const zn = (x: number) => (Math.round(x) >= 0 ? `+${kg(x)}` : `−${kg(-x)}`);
const m = (mm: number) => `${formatDecimal(mm / 1000, 2)}${NB}m`;
const st = (c: number) => `${formatDecimal(c, 1).replace("-", "−")}${NB}°C`;
const icon = (name?: string) => {
  const I = ICON_SET.find((i) => i.name === name)?.Icon;
  return I ? <I className="cx-icon" /> : undefined;
};

export type DemoVec = { id: string; nazev: string; kg: number; ks?: number; mm: number; ikona?: string; vazeno?: boolean };
export type DemoPripad = { id: string; nazev: string; popis: string; tp: VstupHmotnosti["tp"]; zaklad: VstupHmotnosti["zaklad"]; polozky: DemoVec[] };
export type DemoVrstva = { id: string; nazev: string; tloustkaMm: number; lambda: number; mu?: number; sdM?: number; druh: WallLayerKind };
export type StavbaDemoData = {
  t: T;
  pripady: DemoPripad[];
  vrstvy: DemoVrstva[];
  podminky: { id: string; nazev: string; popis: string; vnitrniC: number; vlhkostProc: number; venkovniC: number }[];
};

function naprava(t: T, r: VysledekHmotnosti, p: boolean, mez: number | undefined): AxleReadout {
  const label = t[p ? "hm.predni" : "hm.zadni"]!;
  const load = p ? r.predniKg : r.zadniKg;
  const added = p ? r.pridanoPredniKg : r.pridanoZadniKg;
  const rez = p ? r.rezervaPredniKg : r.rezervaZadniKg;
  if (load === null) return { label, loadKg: null, addedKg: added, limitKg: mez ?? null, state: "info", stateWord: t["hm.nezjisteno"]!, valueText: "–" };
  const nad = r.kontroly.some((k) => k.kod === (p ? "PREDNI_NAD" : "ZADNI_NAD"));
  const state: AxleState = nad ? "block" : mez === undefined || rez === null ? "info" : "ok";
  const detail = rez === null || mez === undefined ? "" : fill(t[rez >= 0 ? "hm.rezerva" : "hm.nad"], { mez: kg(mez), r: kg(Math.abs(rez)) });
  return { label, loadKg: load, addedKg: added, limitKg: mez ?? null, state, stateWord: t[`hm.stav.${state}`]!, valueText: kg(load), detailText: detail };
}

/** Hmotnost v malém: příklady jako čipy, výsledek nahoře, oddíly zadání, řádky věcí, Vrátit a lišta výsledku. */
function HmotnostDemo({ d }: { d: StavbaDemoData }) {
  const { t } = d;
  const [pripadId, setPripadId] = useState(d.pripady[0]!.id);
  const pripad = d.pripady.find((p) => p.id === pripadId)!;
  const [veci, setVeci] = useState<DemoVec[]>(pripad.polozky);
  const [otevrena, setOtevrena] = useState<string | null>(null);
  const [odebrana, setOdebrana] = useState<{ vec: DemoVec; index: number } | null>(null);

  const vyber = (id: string) => {
    const p = d.pripady.find((x) => x.id === id)!;
    setPripadId(id);
    setVeci(p.polozky);
    setOtevrena(null);
    setOdebrana(null);
  };
  const zmen = (id: string, z: Partial<DemoVec>) => setVeci((v) => v.map((x) => (x.id === id ? { ...x, ...z } : x)));
  const r = hmotnostANapravy({
    tp: pripad.tp,
    zaklad: pripad.zaklad,
    polozky: veci.filter((v) => !v.vazeno).map((v) => ({ id: v.id, hmotnostKg: v.kg, ks: v.ks, polohaMm: v.mm })),
  });
  if (r.stav !== "ok") return null;
  const front = naprava(t, r, true, pripad.tp.maxPredniKg);
  const rear = naprava(t, r, false, pripad.tp.maxZadniKg);
  const horsi = [front, rear].find((a) => a.state === "block");
  const celkemNad = r.kontroly.some((k) => k.kod === "CELKEM_NAD");
  const dockKind = horsi || celkemNad ? "block" : "ok";
  const vratit = odebrana ? (
    <UndoNotice
      autoFocus
      text={fill(t["hm.odebrano"], { n: odebrana.vec.nazev })}
      actionLabel={t["hm.vratit"]!}
      actionAria={`${t["hm.vratit"]}: ${odebrana.vec.nazev}`}
      onAction={() => {
        setVeci((x) => [...x.slice(0, odebrana.index), odebrana.vec, ...x.slice(odebrana.index)]);
        setOdebrana(null);
      }}
    />
  ) : null;
  const veta = (a: AxleReadout) => `${a.label} ${a.valueText}${a.limitKg !== null ? ` z${NB}${kg(a.limitKg)}` : ""}: ${a.stateWord.toLowerCase()}.`;

  return (
    <div className="sg-stavba" id="sg-hm">
      <ExamplePicker compact title={t["hm.priklady"]} items={d.pripady.map((p) => ({ id: p.id, label: p.nazev, description: p.popis }))} activeId={pripadId} onSelect={vyber} />
      <section className="sg-stavba__vysledek" id="sg-hm-vysledek" aria-labelledby="sg-hm-vh">
        <h3 id="sg-hm-vh" className="sg-stavba__h">
          {fill(t["hm.celkem"], { c: kg(r.celkemKg), max: kg(pripad.tp.maxKg) })}
        </h3>
        <AxleLoadView
          label={t["hm.obrazek"]!}
          summary={`${veta(front)} ${veta(rear)}`}
          wheelbaseMm={pripad.tp.rozvorMm}
          front={front}
          rear={rear}
          items={veci
            .filter((v) => !v.vazeno)
            .map((v, i) => {
              const q = r.polozky.find((x) => x.id === v.id)!;
              return {
                id: v.id,
                positionMm: v.mm,
                label: `${v.ks && v.ks > 1 ? `${v.ks}× ` : ""}${v.nazev}`,
                valueText: kg(q.celkemKg),
                description: fill(t["hm.popisVeci"], { n: v.nazev, kg: kg(q.celkemKg), m: m(v.mm), p: zn(q.predniKg), z: zn(q.zadniKg) }),
                icon: icon(v.ikona),
                mark: String(i + 1),
              };
            })}
          itemsLabel={t["hm.coVezete"]!}
          activeId={otevrena ?? undefined}
        />
      </section>
      <FoldSection title={t["hm.tp"]} summary={fill(t["hm.tpSouhrn"], { max: kg(pripad.tp.maxKg), rozvor: `${formatDecimal(pripad.tp.rozvorMm, 0)}${NB}mm` })}>
        <p className="cx-hint">{t["hm.tpText"]}</p>
      </FoldSection>
      <FoldSection title={t["hm.coVezete"]} summary={fill(t["hm.vecSouhrn"], { n: veci.length, kg: kg(r.pridanoKg) })} defaultOpen openWide>
        <ul className="sg-stavba__seznam">
          {veci.map((v, i) => {
            const q = r.polozky.find((x) => x.id === v.id);
            const open = otevrena === v.id;
            return (
              <Fragment key={v.id}>
                {odebrana && odebrana.index === i ? <li>{vratit}</li> : null}
                <li>
                <ItemRow
                  icon={icon(v.ikona) ?? <span className="cx-num">{i + 1}</span>}
                  title={`${v.ks && v.ks > 1 ? `${v.ks}× ` : ""}${v.nazev}`}
                  meta={fill(t["hm.meta"], { kg: kg(v.kg), m: m(v.mm) })}
                  value={q ? fill(t["hm.rozlozeni"], { p: zn(q.predniKg), z: zn(q.zadniKg) }) : undefined}
                  muted={v.vazeno}
                  mutedText={t["hm.zvazeno"]}
                  expanded={open}
                  toggle={{ label: t["hm.upravit"]!, closeLabel: t["hm.zavrit"], aria: `${t["hm.upravit"]}: ${v.nazev}`, onClick: () => setOtevrena(open ? null : v.id) }}
                  remove={{
                    label: t["hm.odebrat"]!,
                    aria: `${t["hm.odebrat"]}: ${v.nazev}`,
                    onClick: () => {
                      setOdebrana({ vec: v, index: i });
                      setVeci((x) => x.filter((y) => y.id !== v.id));
                      if (open) setOtevrena(null);
                    },
                  }}
                >
                  <Stepper
                    label={t["hm.ks"]}
                    value={v.ks ?? 1}
                    min={1}
                    max={50}
                    onChange={(n) => zmen(v.id, { ks: n })}
                    decLabel={t["hm.ksMinus"]!}
                    incLabel={t["hm.ksPlus"]!}
                  />
                  <Slider
                    label={t["hm.poloha"]}
                    value={v.mm}
                    min={-1500}
                    max={pripad.tp.rozvorMm + 3500}
                    step={50}
                    onChange={(n) => zmen(v.id, { mm: n })}
                    formatValue={(n) => fill(t["hm.polohaText"], { m: m(n) })}
                    decrement={{ text: "−", label: t["hm.dopredu"]! }}
                    increment={{ text: "+", label: t["hm.dozadu"]! }}
                    marks={[
                      { value: 0, label: t["hm.predni"] },
                      { value: pripad.tp.rozvorMm, label: t["hm.zadni"] },
                    ]}
                    note={t["hm.polohaNapoveda"]}
                  />
                  <label className="sg-stavba__check">
                    <input type="checkbox" checked={!!v.vazeno} onChange={(e) => zmen(v.id, { vazeno: e.currentTarget.checked })} />
                    <span>{t["hm.bylo"]}</span>
                  </label>
                </ItemRow>
                </li>
              </Fragment>
            );
          })}
          {odebrana && odebrana.index >= veci.length ? <li>{vratit}</li> : null}
        </ul>
      </FoldSection>
      <p className="cx-hint">{t["hm.dockHint"]}</p>
      <ResultDock
        targetId="sg-hm-vysledek"
        scopeId="sg-hm"
        label={t["hm.dock"]!}
        kind={dockKind}
        word={horsi ? `${horsi.label}: ${horsi.stateWord.toLowerCase()}` : celkemNad ? t["hm.stav.block"] : t["hm.stav.ok"]}
        value={horsi ? `${horsi.valueText} / ${kg(horsi.limitKg ?? 0)}` : kg(r.celkemKg)}
        actionLabel={t["hm.ukazat"]!}
        actionAria={t["hm.ukazatAria"]}
      />
    </div>
  );
}

/** Izolace v malém: pořadí vrstev tlačítky Výš / Níž a řez stěnou z enginu kondenzace. */
function IzolaceDemo({ d }: { d: StavbaDemoData }) {
  const { t } = d;
  const [podminkyId, setPodminkyId] = useState(d.podminky[0]!.id);
  const pod = d.podminky.find((p) => p.id === podminkyId)!;
  const [vrstvy, setVrstvy] = useState(d.vrstvy);
  const posun = (i: number, o: number) =>
    setVrstvy((v) => {
      const n = [...v];
      [n[i], n[i + o]] = [n[i + o]!, n[i]!];
      return n;
    });
  const r = useMemo(
    () =>
      kondenzace({
        vnitrniC: pod.vnitrniC,
        vlhkostProc: pod.vlhkostProc,
        venkovniC: pod.venkovniC,
        smer: "stena",
        skladba: vrstvy.map((v) => ({ id: v.id, tloustkaMm: v.tloustkaMm, lambda: v.lambda, mu: v.mu, sdM: v.sdM })),
      }),
    [pod, vrstvy],
  );
  if (r.stav !== "ok") return null;
  const kody = new Set(r.polozky.map((p) => p.kod));
  const stav = kody.has("POVRCH_ROSI") ? "block" : kody.has("KONDENZACE_NAD_MERITKEM") ? "warn" : kody.has("KONDENZACE_POD_MERITKEM") ? "info" : "ok";
  const vrstvyKresby = [...vrstvy.map((v) => ({ id: v.id, label: v.nazev, detailText: `${formatDecimal(v.tloustkaMm, 2)}${NB}mm`, thicknessMm: v.tloustkaMm, kind: v.druh })), { id: "plech", label: t["iz.plech"]!, thicknessMm: 0, kind: "metal" as const }];
  const plech = r.rozhrani[r.rozhrani.length - 1]!.teplotaC;
  return (
    <div className="sg-stavba">
      <ExamplePicker compact title={t["iz.priklady"]} items={d.podminky.map((p) => ({ id: p.id, label: p.nazev, description: p.popis }))} activeId={podminkyId} onSelect={setPodminkyId} />
      <WallSection
        label={t["iz.obrazek"]!}
        summary={fill(t["iz.souhrn"], { stav: t[`iz.stav.${stav}`]!, rb: st(r.rosnyBodC), povrch: st(r.teplotaPovrchuC), plech: st(plech) })}
        layers={vrstvyKresby}
        boundaryTempsC={r.rozhrani.map((z) => z.teplotaC)}
        insideC={pod.vnitrniC}
        outsideC={pod.venkovniC}
        dewPointC={r.rosnyBodC}
        zoneMm={r.zonaPodRosnymBodemMm ? { from: r.zonaPodRosnymBodemMm.od, to: r.zonaPodRosnymBodemMm.do } : null}
        zoneKind={r.kondenzace.length ? "condensation" : "risk"}
        wetBoundaries={r.kondenzace.map((k) => k.rozhrani)}
        readouts={[
          { label: t["iz.uvnitr"]!, valueText: st(pod.vnitrniC) },
          { label: t["iz.povrch"]!, valueText: st(r.teplotaPovrchuC) },
          { label: t["iz.plech"]!, valueText: st(plech) },
          { label: t["iz.u"]!, valueText: `${formatDecimal(r.u, 2)}${NB}W/(m²·K)` },
        ]}
        state={stav}
        stateWord={t[`iz.stav.${stav}`]!}
        insideLabel={fill(t["iz.uvnitrStrana"], { c: st(pod.vnitrniC) })}
        outsideLabel={fill(t["iz.venkuStrana"], { c: st(pod.venkovniC) })}
        dewText={fill(t["iz.rosny"], { c: st(r.rosnyBodC) })}
        zoneText={t[r.kondenzace.length ? "iz.zona" : "iz.zonaRiziko"]}
        keys={{ curve: t["iz.kCurve"]!, dew: t["iz.kDew"]!, zone: t[r.kondenzace.length ? "iz.kZona" : "iz.kZonaRiziko"] }}
        layersLabel={t["iz.vrstvy"]!}
        caption={t["iz.popisek"]}
      />
      <ul className="sg-stavba__seznam" aria-label={t["iz.vrstvy"]}>
        {vrstvy.map((v, i) => (
          <li key={v.id}>
            <ItemRow
              title={v.nazev}
              meta={`${formatDecimal(v.tloustkaMm, 2)}${NB}mm`}
              moveUp={{ label: t["iz.vys"]!, aria: `${t["iz.vys"]}: ${v.nazev}`, onClick: () => posun(i, -1), disabled: i === 0 }}
              moveDown={{ label: t["iz.niz"]!, aria: `${t["iz.niz"]}: ${v.nazev}`, onClick: () => posun(i, 1), disabled: i === vrstvy.length - 1 }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StavbaDemo({ d, cast }: { d: StavbaDemoData; cast: "hmotnost" | "izolace" }) {
  return cast === "hmotnost" ? <HmotnostDemo d={d} /> : <IzolaceDemo d={d} />;
}
