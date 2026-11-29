export type SegmentPart = {
  /** Název části do legendy, např. „Přímo z 12 V“. */
  label: string;
  /** Velikost části (výstup výpočtu). Šířka = hodnota / součet všech částí, nic dalšího se nepočítá. */
  value: number;
  /** Hodnota už naformátovaná, např. „450 Wh“: uvnitř části (když se vejde) a v legendě. */
  valueText: string;
  /** Plná měď, nebo šrafovaná měď (tvar odliší části i bez barev). */
  fill: "solid" | "hatch";
};

export type SegmentBarProps = {
  /** Celý obsah pruhu jednou větou pro čtečku (role="img"), např. „Přímo z 12 V 450 Wh, přes měnič 1 390 Wh za den“. */
  label: string;
  /** Nejvýš 6 částí v pořadí zleva. Části s nulou se nekreslí, v legendě zůstanou. */
  parts: SegmentPart[];
  /** Legenda pod pruhem ve stejném pořadí (výchozí ano). */
  legend?: boolean;
};

const MAX_PARTS = 6;
const positive = (v: number) => Number.isFinite(v) && v > 0;

/**
 * Jeden celek rozdělený na části: pruh 28 px, mezi částmi 2 px mezera, částka uvnitř části, když se vejde
 * (jinak se schová a zůstane v legendě). Změna velikosti přechodem 200 ms, při omezeném pohybu bez animace.
 */
export function SegmentBar({ label, parts, legend = true }: SegmentBarProps) {
  const list = parts.slice(0, MAX_PARTS);
  const total = list.reduce((s, p) => s + (positive(p.value) ? p.value : 0), 0);
  let seen = false;
  return (
    <div className="cx-segbar">
      <div className={`cx-segbar__bar${total > 0 ? "" : " cx-segbar__bar--empty"}`} role="img" aria-label={label}>
        {total > 0
          ? list.map((p, i) => {
              const on = positive(p.value);
              const sep = on && seen;
              if (on) seen = true;
              return (
                <span
                  key={i}
                  className={`cx-segbar__part cx-segbar__part--${p.fill}${on ? "" : " cx-segbar__part--zero"}${sep ? " cx-segbar__part--sep" : ""}`}
                  style={{ flexGrow: on ? (p.value / total) * 100 : 0 }}
                >
                  <span className="cx-segbar__value cx-num">{p.valueText}</span>
                </span>
              );
            })
          : null}
      </div>
      {legend ? (
        <ul className="cx-segbar__legend" aria-hidden="true">
          {list.map((p, i) => (
            <li key={i}>
              <i className={`cx-segbar__swatch cx-segbar__swatch--${p.fill}`} />
              <span>{p.label}</span>
              <b className="cx-num">{p.valueText}</b>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
