// Kalkulačka velikosti baterie (oddíl C v docs/KALKULACKY_ALFA.md). Počítá engine.
// Nádrž a pruhy jen převádějí výstup enginu na tvar.
import { potrebnaBaterie, vydrzBaterie, type Soustava } from "@caravanix/engine";
import { BarList, IconBattery, ResultCard, SegmentedControl, TankGauge } from "@caravanix/ui";
import { ChybaVstupu, Cislo, CisloPosuvnik, NBSP, Priklady, Sdileni, cislo, dnu, fill, fmt, Predpoklady, Hlaska, useStavVUrl, useUlozDoCesty, Prevzato, OdkazNaSpotrebice, type Texts } from "./spolecne.tsx";
import { Odkazy } from "../../lib/odkazy.ts";

const STRANKA = "/cs/kalkulacka-baterie/";

const cele = (n: number | undefined) => (n === undefined ? undefined : String(Math.round(n)));
const VYCHOZI = { u: 12 as number, wh: "800", dny: "3", ah: "", vy: "90", pv: "" };

/** Dělicí čárky po dnech (jen do 14 dní, víc by splynulo). */
const dilkyDnu = (dny: number) => (dny > 1 && dny <= 14 ? Array.from({ length: Math.floor(dny) }, (_, i) => (i + 1) / dny) : []);

export function KalkBaterie({ t }: { t: Texts }) {
  const [s, set, prevzato, aktivni, zdroj] = useStavVUrl(VYCHOZI, (c) => ({ u: c.u, wh: cele(c.wh), ah: cele(c.ahMam), pv: cele(c.proudVse) }));
  const napeti = (s.u === 24 ? 24 : 12) as Soustava;
  const vyuzitelnost = cislo(s.vy) / 100;
  const potreba = potrebnaBaterie({ WhDenne: cislo(s.wh), dnyAutonomie: cislo(s.dny), napeti, vyuzitelnost });
  const vydrz = vydrzBaterie({ kapacitaAh: cislo(s.ah), napeti, vyuzitelnost, WhDenne: cislo(s.wh) });
  const r = { t, chyba: t["spol.rozsah"]! };

  useUlozDoCesty({ u: napeti, wh: cislo(s.wh), ahPotreba: potreba.stav === "ok" ? potreba.AhZaokrouhleno : undefined }, aktivni);
  return (
    <div className="kalk">
      <Prevzato t={t} ukaz={prevzato} text={zdroj === "spotrebice" ? <Odkazy text={fill(t["sp.prevzatoZeSpotrebicu"], { wh: fmt(cislo(s.wh), 0) })} aktualni={STRANKA} /> : undefined} />
      <Priklady t={t} kalkulacka="baterie" vychozi={VYCHOZI} stav={s} nastav={set} />
      <section className="kalk-blok">
        <div className="kalk-mrizka kalk-mrizka--posuvniky">
          <SegmentedControl
            legend={t["spol.napeti"]}
            value={String(napeti) as "12" | "24"}
            onChange={(v) => set({ u: Number(v) })}
            options={[
              { value: "12", label: `12${NBSP}V`, sub: t["ba.12sub"] },
              { value: "24", label: `24${NBSP}V`, sub: t["ba.24sub"] },
            ]}
          />
          <CisloPosuvnik {...r} label={t["ba.spotreba"]!} unit="Wh" value={s.wh} onChange={(wh) => set({ wh })} od={100} do={3000} krok={50} min={1} max={50000} hint={t["ba.spotrebaHint"]} />
        </div>
        <OdkazNaSpotrebice t={t} kam="baterie" stav={s} />
        <Predpoklady t={t}>
          <Cislo label={t["ba.vyuzitelnost"]} unit="%" value={s.vy} onChange={(vy) => set({ vy })} min={50} max={100} chyba={t["spol.rozsah"]!} hint={t["ba.vyuzitelnostHint"]} />
        </Predpoklady>
      </section>

      <section className="kalk-blok" aria-labelledby="ba-h1">
        <h2 id="ba-h1">{t["ba.h2potreba"]}</h2>
        <CisloPosuvnik {...r} hint={t["ba.dnyHint"]} label={t["ba.dny"]!} unit={t["ba.dnyJednotka"]!} value={s.dny} onChange={(dny) => set({ dny })} od={0.5} do={14} krok={0.5} min={0.5} max={14} />
        {potreba.stav === "ok" ? (
          <ResultCard
            title={t["ba.vysledek"]}
            primary={{ label: t["ba.kapacita"], value: fmt(potreba.AhZaokrouhleno, 0), unit: "Ah", note: fill(t["ba.kapacitaNote"], { ah: fmt(potreba.Ah, 1), wh: fmt(potreba.WhPotreba, 0) }) }}
          >
            <div className="cx-notices">
              <p>{fill(t["ba.koupit"], { ah: fmt(potreba.AhZaokrouhleno, 0), u: String(napeti), kwh: fmt(potreba.WhPotreba / 1000, 1) })}</p>
              {cislo(s.pv) > 0 ? <Hlaska kind="warn" word={t["spol.pozor"]!}>{fill(t["ba.bms"], { a: s.pv })}</Hlaska> : null}
              <p className="cx-hint">
                {t["ba.zima"]} <a href="/cs/lekce/nabijeni-lifepo4-v-zime/">{t["sb.MRAZodkaz"]}</a>
              </p>
            </div>
            {(() => {
              const mam = cislo(s.ah);
              const nej = Math.max(potreba.AhZaokrouhleno, Number.isFinite(mam) ? mam : 0, 1);
              return (
                <BarList
                  caption={t["ba.porovnani"]}
                  rows={[
                    { label: t["ba.potrebujete"], icon: <IconBattery className="cx-icon" />, value: `${fmt(potreba.AhZaokrouhleno, 0)}${NBSP}Ah`, share: potreba.AhZaokrouhleno / nej, tone: "copper" },
                    ...(Number.isFinite(mam)
                      ? [{ label: t["ba.mate"], icon: <IconBattery className="cx-icon" />, value: `${fmt(mam, 0)}${NBSP}Ah`, share: mam / nej, tone: "muted" as const }]
                      : []),
                  ]}
                />
              );
            })()}
          </ResultCard>
        ) : (
          <ChybaVstupu t={t} pole={potreba.pole} />
        )}
      </section>

      <section className="kalk-blok" aria-labelledby="ba-h2">
        <h2 id="ba-h2">{t["ba.h2vydrz"]}</h2>
        <CisloPosuvnik {...r} label={t["ba.mamAh"]!} unit="Ah" value={s.ah} onChange={(ah) => set({ ah })} od={50} do={600} krok={10} min={1} max={2000} />
        {s.ah.trim() === "" ? (
          <p className="cx-hint">{t["ba.mamPrazdne"]}</p>
        ) : vydrz.stav === "ok" ? (
          <ResultCard
            title={t["ba.vysledek"]}
            primary={{ label: t["ba.vydrzi"], value: fmt(vydrz.dny, 1), unit: dnu(Math.round(vydrz.dny * 10) / 10, t), note: fill(t["ba.vydrziNote"], { h: fmt(vydrz.hodin, 0) }) }}
          >
            <TankGauge
              size="lg"
              level={1}
              dividers={dilkyDnu(vydrz.dny)}
              label={fill(t["ba.nadrzAria"], { dny: fmt(vydrz.dny, 1) })}
              caption={
                <>
                  <b>{fill(t["ba.nadrz"], { ah: fmt(cislo(s.ah), 0) })}</b>
                  {dilkyDnu(vydrz.dny).length ? t["ba.nadrzDilek"] : t["ba.nadrzBezDilku"]}
                </>
              }
            />
          </ResultCard>
        ) : (
          <ChybaVstupu t={t} pole={vydrz.pole} />
        )}
      </section>
      <p className="cx-hint">{t["ba.predpoklad"]}</p>
      <Sdileni
        t={t}
        karta={
          potreba.stav === "ok"
            ? {
                title: t["ba.h1"]!,
                inputs: `${s.wh} Wh/den · ${s.dny} ${t["ba.dnyJednotka"]} · ${napeti} V`,
                primary: { label: t["ba.kapacita"]!, value: fmt(potreba.AhZaokrouhleno, 0), unit: "Ah" },
                secondary: vydrz.stav === "ok" ? [{ label: `${t["ba.vydrzi"]} (${s.ah} Ah)`, value: fmt(vydrz.dny, 1), unit: t["ba.dnyJednotka"] }] : [],
              }
            : null
        }
      />
    </div>
  );
}
