// Nastavení nabíječů a BMS pro LiFePO4 (kapitola P v docs/KALKULACKY_ALFA.md). Počítá engine nastaveniLifepo4;
// komponenta jen skládá vstupy, tabulku nastavení pro každý nabíječ a kontrolní seznam.
import { nastaveniLifepo4, type PolozkaLifepo4, type Soustava } from "@caravanix/engine";
import { IconBattery, IconBlock, IconBooster, IconInfo, IconMppt, IconOk, IconPlug, IconInverter, IconWarn, ResultCard, SegmentedControl } from "@caravanix/ui";

// Stav vždy barvou, ikonou a slovem (zadání designu, kap. 2).
const IKONA_DRUHU = { blok: IconBlock, varovani: IconWarn, ok: IconOk, info: IconInfo } as const;
import type { ReactNode } from "react";
import { ChybaVstupu, Cislo, CisloPosuvnik, NBSP, Prevzato, Sdileni, cislo, fill, fmt, useStavVUrl, type Texts } from "./spolecne.tsx";
import "../Kontroly.css";
import { Odkazy } from "../../lib/odkazy.ts";

const cele = (n: number | undefined) => (n === undefined ? undefined : String(Math.round(n)));
const VYCHOZI = {
  u: 12 as number,
  ah: "200",
  typ: "hotova",
  sol: "20",
  boo: "30",
  nab: "0",
  mn: "0",
  alt: false as boolean,
  da: "",
  df: "",
  dn: "",
  dt: "",
  dm: "",
  od: "",
};
type Stav = typeof VYCHOZI;

/** Prázdné pole = nezadáno (undefined), jinak číslo pro engine. */
const volitelne = (raw: string) => (raw.trim() === "" ? undefined : cislo(raw));

const DESETINY = new Set(["absorpce", "float", "mez"]);

export function KalkLifepo4({ t }: { t: Texts }) {
  const [s, set, prevzato] = useStavVUrl<Stav>(VYCHOZI, (c) => ({
    u: c.u,
    ah: cele(c.ahMam ?? c.ahPotreba),
    ...(c.ba ? { boo: cele(c.ba) } : {}),
    ...(c.regA ? { sol: cele(c.regA) } : {}),
    ...(c.nabA ? { nab: cele(c.nabA) } : {}),
  }));
  const napeti = (s.u === 24 ? 24 : 12) as Soustava;
  const datasheet = Object.fromEntries(
    Object.entries({ absorpceV: volitelne(s.da), floatV: volitelne(s.df), maxNabijeciA: volitelne(s.dn), trvalyProudA: volitelne(s.dt), minTeplotaNabijeniC: volitelne(s.dm) }).filter(
      ([, v]) => v !== undefined,
    ),
  );
  const v = nastaveniLifepo4({
    napeti,
    kapacitaAh: cislo(s.ah),
    typ: s.typ === "clanky" ? "clanky" : "hotova",
    datasheet,
    nabijece: { solarA: cislo(s.sol || "0"), boosterA: cislo(s.boo || "0"), nabijeckaA: cislo(s.nab || "0"), menicNabijeckaA: cislo(s.mn || "0") },
    alternatorPrimo: s.alt,
    ...(volitelne(s.od) !== undefined ? { trvalyOdberA: volitelne(s.od)! } : {}),
  });
  const r = { t, chyba: t["spol.rozsah"]! };

  const text = (p: PolozkaLifepo4) => {
    const vars: Record<string, string> = {};
    for (const [k, x] of Object.entries(p.hodnoty ?? {})) vars[k] = fmt(x, DESETINY.has(k) ? 1 : 0);
    return fill(t[`lf.k.${p.kod}`], vars);
  };
  const nabijece: { id: string; ikona: ReactNode; a: number }[] = [
    { id: "sol", ikona: <IconMppt className="cx-icon" />, a: cislo(s.sol || "0") },
    { id: "boo", ikona: <IconBooster className="cx-icon" />, a: cislo(s.boo || "0") },
    { id: "nab", ikona: <IconPlug className="cx-icon" />, a: cislo(s.nab || "0") },
    { id: "mn", ikona: <IconInverter className="cx-icon" />, a: cislo(s.mn || "0") },
  ].filter((x) => x.a > 0);

  return (
    <div className="kalk">
      <Prevzato t={t} ukaz={prevzato} />
      <section className="kalk-blok" aria-labelledby="lf-h-bat">
        <h2 id="lf-h-bat">{t["lf.h2baterie"]}</h2>
        <SegmentedControl
          legend={t["spol.napeti"]}
          value={String(napeti) as "12" | "24"}
          onChange={(x) => set({ u: Number(x) })}
          options={[
            { value: "12", label: `12${NBSP}V`, sub: t["lf.12sub"] },
            { value: "24", label: `24${NBSP}V`, sub: t["lf.24sub"] },
          ]}
        />
        <SegmentedControl
          legend={t["lf.typ"]}
          value={s.typ === "clanky" ? "clanky" : "hotova"}
          onChange={(typ) => set({ typ })}
          options={[
            { value: "hotova", label: t["lf.hotova"], sub: t["lf.hotovaSub"] },
            { value: "clanky", label: t["lf.clanky"], sub: t["lf.clankySub"] },
          ]}
        />
        <CisloPosuvnik {...r} label={t["lf.ah"]!} unit="Ah" value={s.ah} onChange={(ah) => set({ ah })} od={50} do={600} krok={10} min={10} max={2000} />
      </section>

      <section className="kalk-blok" aria-labelledby="lf-h-nab">
        <h2 id="lf-h-nab">{t["lf.h2nabijece"]}</h2>
        <p className="cx-hint">{t["lf.nabijeceHint"]}</p>
        <div className="kalk-mrizka">
          <Cislo label={t["lf.sol"]} unit="A" value={s.sol} onChange={(sol) => set({ sol })} min={0} max={1000} chyba={t["spol.rozsah"]!} hint={t["lf.solHint"]} />
          <Cislo label={t["lf.boo"]} unit="A" value={s.boo} onChange={(boo) => set({ boo })} min={0} max={1000} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.nab"]} unit="A" value={s.nab} onChange={(nab) => set({ nab })} min={0} max={1000} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.mn"]} unit="A" value={s.mn} onChange={(mn) => set({ mn })} min={0} max={1000} chyba={t["spol.rozsah"]!} />
        </div>
        <label className="kalk-check">
          <input type="checkbox" checked={s.alt} onChange={(e) => set({ alt: e.target.checked })} />
          <span>{t["lf.alt"]}</span>
        </label>
      </section>

      <section className="kalk-blok" aria-labelledby="lf-h-ds">
        <h2 id="lf-h-ds">{t["lf.h2datasheet"]}</h2>
        <p className="cx-hint">{t["lf.datasheetHint"]}</p>
        <div className="kalk-mrizka">
          <Cislo label={t["lf.da"]} unit="V" value={s.da} onChange={(da) => set({ da })} min={12 * (napeti / 12)} max={15.5 * (napeti / 12)} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.df"]} unit="V" value={s.df} onChange={(df) => set({ df })} min={12 * (napeti / 12)} max={15.5 * (napeti / 12)} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.dn"]} unit="A" value={s.dn} onChange={(dn) => set({ dn })} min={1} max={2000} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.dt"]} unit="A" value={s.dt} onChange={(dt) => set({ dt })} min={1} max={2000} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.dm"]} unit="°C" value={s.dm} onChange={(dm) => set({ dm })} min={-40} max={30} chyba={t["spol.rozsah"]!} />
          <Cislo label={t["lf.od"]} unit="A" value={s.od} onChange={(od) => set({ od })} min={0} max={2000} chyba={t["spol.rozsah"]!} hint={<Odkazy text={t["lf.odHint"]} aktualni="/cs/nastaveni-lifepo4/" />} />
        </div>
      </section>

      {v.stav === "ok" ? (
        <>
          <section className="kalk-blok" aria-labelledby="lf-h-vysl">
            <h2 id="lf-h-vysl">{t["lf.h2vysledek"]}</h2>
            <ResultCard
              title={fill(t["lf.vysledek"], { u: String(napeti), n: String(v.clanku) })}
              primary={{
                label: t["lf.absorpce"],
                value: fmt(v.absorpceV, 1),
                unit: "V",
                note: t[v.zdrojNapeti === "datasheet" ? "lf.zDatasheetu" : "lf.priklad"],
              }}
              secondary={[
                { label: t["lf.float"], value: fmt(v.floatV, 1), unit: "V", note: t["lf.floatNote"] },
                { label: t["lf.dobaAbsorpce"], value: fmt(v.absorpceHodin, 0), unit: "h", note: t["lf.dobaNote"] },
              ]}
              status={
                v.souhrn.blok > 0
                  ? { kind: "block", word: t["spol.stop"]! }
                  : v.souhrn.varovani > 0
                    ? { kind: "warn", word: t["spol.pozor"]! }
                    : { kind: "ok", word: t["spol.ok"]! }
              }
            >
              <div className="lf-tabulka cx-table" role="region" aria-labelledby="lf-h-vysl" tabIndex={0}>
                <table>
                  <caption>{t["lf.tabCaption"]}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t["lf.tabNabijec"]}</th>
                      <th scope="col">{t["lf.tabAbsorpce"]}</th>
                      <th scope="col">{t["lf.tabFloat"]}</th>
                      <th scope="col">{t["lf.tabKompenzace"]}</th>
                      <th scope="col">{t["lf.tabProud"]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nabijece.map((x) => (
                      <tr key={x.id}>
                        <th scope="row">
                          <span className="lf-nabijec">
                            {x.ikona} {t[`lf.${x.id}`]}
                          </span>
                        </th>
                        <td className="cx-num" data-label={t["lf.tabAbsorpce"]}>{fill(t["lf.tabAbsorpceHodnota"], { v: fmt(v.absorpceV, 1), h: fmt(v.absorpceHodin, 0) })}</td>
                        <td className="cx-num" data-label={t["lf.tabFloat"]}>{fill(t["lf.tabFloatHodnota"], { v: fmt(v.floatV, 1) })}</td>
                        <td data-label={t["lf.tabKompenzace"]}>{t["lf.tabKompenzaceHodnota"]}</td>
                        <td className="cx-num" data-label={t["lf.tabProud"]}>{`${fmt(x.a, 0)}${NBSP}A`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <dl className="kp-det lf-det">
                <dt>{t["lf.detTeplota"]}</dt>
                <dd className="cx-num">{fill(t["lf.detTeplotaHodnota"], { c: fmt(v.minTeplotaNabijeniC, 0) })}</dd>
                <dt>{t["lf.detNabijeni"]}</dt>
                <dd className="cx-num">{fill(t["lf.detNabijeniHodnota"], { a: fmt(v.nabijeciA, 0), c: fmt(v.nabijeciC, 2) })}</dd>
                <dt>{t["lf.detChladno"]}</dt>
                <dd className="cx-num">{`${fmt(v.chladnoMaxA, 0)}${NBSP}A`}</dd>
                <dt>{t["lf.detOdber"]}</dt>
                <dd className="cx-num">{`${fmt(v.maxOdberA, 0)}${NBSP}A`}</dd>
              </dl>
            </ResultCard>
          </section>

          <section className="kontroly-sekce" aria-labelledby="lf-h-kontrola">
            <h2 id="lf-h-kontrola">{t["lf.h2kontrola"]}</h2>
            <ul className="kontroly">
              {v.polozky.map((p, i) => (
                <li key={`${p.kod}-${i}`} className={`kontrola kontrola--${p.druh}`}>
                  <span className="kontrola__druh">
                    {(() => {
                      const Ikona = IKONA_DRUHU[p.druh];
                      return <Ikona className="cx-icon" />;
                    })()}
                    {t[`lf.druh.${p.druh}`]}
                  </span>
                  <span className="kontrola__text">{text(p)}</span>
                </li>
              ))}
            </ul>
            <p className="cx-hint">
              {t["lf.prirucka"]} <a href="/cs/lekce/lifepo4-nastaveni-komprese-podvody/">{t["lf.priruckaOdkaz"]}</a>
            </p>
          </section>
          <Sdileni
            t={t}
            karta={{
              title: t["lf.h1"]!,
              inputs: `${napeti} V · ${fmt(cislo(s.ah), 0)} Ah`,
              primary: { label: t["lf.absorpce"]!, value: fmt(v.absorpceV, 1), unit: "V" },
              secondary: [{ label: t["lf.float"]!, value: fmt(v.floatV, 1), unit: "V" }],
            }}
          />
        </>
      ) : (
        <ChybaVstupu t={t} pole={v.pole} />
      )}
      <p className="cx-hint">
        <IconBattery className="cx-icon" /> {t["lf.podklad"]}
      </p>
    </div>
  );
}
