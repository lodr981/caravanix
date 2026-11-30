import type { CSSProperties, ReactNode } from "react";
import { IconArrowRight, IconBlock, IconDrop, IconInfo, IconOk, IconWarn } from "../icons.tsx";

export type WaterTank = {
  /** Název nádrže, např. „Čistá voda“. */
  label: string;
  kind: "clean" | "grey";
  /** Hladina na konci pobytu 0–1 (engine `dnyPrubeh`, poslední den). */
  level: number;
  /** Hlavní hodnota, např. „100 l“. */
  valueText: string;
  /** Druhý řádek, např. „vydrží 3,5 dne“. */
  detailText?: ReactNode;
  state: "ok" | "warn" | "block" | "info";
  /** Slovo stavu (nikdy jen barva), např. „Doléváte 2×“. */
  stateWord: string;
};

export type WaterDay = {
  /** Popisek dne pod sloupcem, např. „3“. */
  label: string;
  /** Podíl objemu čisté a šedé na konci dne 0–1 (engine `dnyPrubeh`). */
  clean: number;
  grey: number;
  /** Na začátku dne se dolévá čistá / vylévá šedá (engine). */
  refill?: boolean;
  empty?: boolean;
  /** Celý den slovy pro čtečku, např. „Den 3: dolít čistou, čistá 60 %, šedá 40 %.“ */
  description: string;
};

export type WaterDaysProps = {
  /** Přístupný název seznamu dnů, např. „Den po dni“. */
  label: string;
  /** Viditelný nadpis pásu dnů. */
  daysTitle?: ReactNode;
  /** 1–2 nádrže (čistá, šedá). */
  tanks: WaterTank[];
  days: WaterDay[];
  /** Vysvětlivky pod pásem: čistá, šedá, dolít, vylít. */
  keys: { clean: string; grey: string; refill: string; empty: string };
  /** Události slovy pod pásem, např. „Dolít čistou: 3. a 6. den. Vylít šedou: 4. den.“ */
  eventsText?: ReactNode;
  caption?: ReactNode;
};

const STATE_ICON = { ok: IconOk, warn: IconWarn, block: IconBlock, info: IconInfo } as const;
const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/**
 * Plánovač vody (podpisový prvek, docs/design/STAVBA.md 4.1): dvě nádrže s hladinou na konci pobytu a pod nimi
 * pás dnů jako „palivoměr“: v každém dni čistá (plná modrá) a šedá (šrafa) na konci dne, nad nimi značka dolití
 * a vylití. Pás se láme po týdnech (7 dní v řádku). Nic nepočítá: podíly a texty dává stránka z enginu.
 */
export function WaterDays({ label, daysTitle, tanks, days, keys, eventsText, caption }: WaterDaysProps) {
  return (
    <figure className="cx-wd">
      <div className="cx-wd__tanks">
        {tanks.map((t, i) => {
          const Icon = STATE_ICON[t.state];
          return (
            <div key={i} className={`cx-wd__tank cx-wd__tank--${t.kind}`}>
              <div className="cx-wd__vessel" aria-hidden="true">
                <span className="cx-wd__fill" style={{ "--cx-wd-l": String(clamp01(t.level)) } as CSSProperties} />
              </div>
              <div className="cx-wd__tanktext">
                <p className={`cx-state cx-state--${t.state}`}>
                  <Icon className="cx-icon" />
                  <span>{t.stateWord}</span>
                </p>
                <p className="cx-wd__tankname">{t.label}</p>
                <p className="cx-wd__value cx-num">{t.valueText}</p>
                {t.detailText ? <p className="cx-wd__detail">{t.detailText}</p> : null}
              </div>
            </div>
          );
        })}
      </div>
      {daysTitle ? <p className="cx-wd__daystitle">{daysTitle}</p> : null}
      <ol className="cx-wd__days" aria-label={label}>
        {days.map((d, i) => (
          <li key={i} className="cx-wd__day">
            <span className="cx-wd__events" aria-hidden="true">
              {d.refill ? (
                <span className="cx-wd__ev cx-wd__ev--refill">
                  <IconDrop className="cx-icon" />
                </span>
              ) : null}
              {d.empty ? (
                <span className="cx-wd__ev cx-wd__ev--empty">
                  <IconArrowRight className="cx-icon" />
                </span>
              ) : null}
            </span>
            <span className="cx-wd__bars" aria-hidden="true">
              <i className="cx-wd__bar cx-wd__bar--clean" style={{ "--cx-wd-l": String(clamp01(d.clean)) } as CSSProperties} />
              <i className="cx-wd__bar cx-wd__bar--grey" style={{ "--cx-wd-l": String(clamp01(d.grey)) } as CSSProperties} />
            </span>
            <span className="cx-wd__daylabel cx-num" aria-hidden="true">
              {d.label}
            </span>
            <span className="cx-visually-hidden">{d.description}</span>
          </li>
        ))}
      </ol>
      <ul className="cx-wd__keys" aria-hidden="true">
        <li>
          <i className="cx-wd__key cx-wd__key--clean" />
          {keys.clean}
        </li>
        <li>
          <i className="cx-wd__key cx-wd__key--grey" />
          {keys.grey}
        </li>
        <li>
          <span className="cx-wd__ev cx-wd__ev--refill">
            <IconDrop className="cx-icon" />
          </span>
          {keys.refill}
        </li>
        <li>
          <span className="cx-wd__ev cx-wd__ev--empty">
            <IconArrowRight className="cx-icon" />
          </span>
          {keys.empty}
        </li>
      </ul>
      {eventsText ? <p className="cx-wd__eventstext">{eventsText}</p> : null}
      {caption ? <figcaption className="cx-wd__caption">{caption}</figcaption> : null}
    </figure>
  );
}
