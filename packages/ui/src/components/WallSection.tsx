import { useId, type CSSProperties, type ReactNode } from "react";
import { IconBlock, IconInfo, IconOk, IconWarn } from "../icons.tsx";

export type WallLayerKind = "metal" | "insulation" | "barrier" | "board" | "air" | "other";

export type WallLayer = {
  id: string;
  /** Název vrstvy do legendy, např. „Kaučuková izolace“. */
  label: string;
  /** Druhý údaj do legendy, např. „19 mm“. */
  detailText?: string;
  /** Tloušťka [mm] (vstup enginu). Plech smí mít 0; tenké vrstvy se kreslí rozšířené na nejmenší šířku. */
  thicknessMm: number;
  /** Druh určuje vzor (plech plný, izolace vlnky, parozábrana měď, obklad léta, mezera prázdná). */
  kind: WallLayerKind;
};

export type WallSectionProps = {
  /** Přístupný název obrázku, např. „Řez stěnou: teplota a rosný bod“. */
  label: string;
  /** Celý výsledek slovy pro čtečku. */
  summary: string;
  /** Vrstvy zevnitř ven, včetně plechu jako poslední vrstvy (stejné pořadí jako `rozhrani` enginu). */
  layers: WallLayer[];
  /** Teploty na rozhraních vrstev z enginu (`rozhrani[].teplotaC`), délka = počet vrstev + 1. */
  boundaryTempsC: number[];
  /** Teplota vzduchu uvnitř a venku (vstup). */
  insideC: number;
  outsideC: number;
  /** Rosný bod (engine). */
  dewPointC: number;
  /** Pásmo pod rosným bodem v mm od vnitřního povrchu (engine `zonaPodRosnymBodemMm`). */
  zoneMm?: { from: number; to: number } | null;
  /**
   * `condensation`: engine hlásí kondenzaci (šrafa barvy bloku). `risk`: teplota je pod rosným bodem, ale pára
   * tam nedojde (např. parozábrana na teplé straně), jen čárkovaný obrys. Výchozí `condensation`.
   */
  zoneKind?: "condensation" | "risk";
  /** Rozhraní, kde engine hlásí kondenzát (`kondenzace[].rozhrani`): kapka na křivce. */
  wetBoundaries?: number[];
  /** Hodnoty nad kresbou, např. „Uvnitř 20 °C“, „Povrch 18,6 °C“, „Plech −8,7 °C“. */
  readouts: { label: string; valueText: string }[];
  state: "ok" | "warn" | "block" | "info";
  /** Slovo stavu, např. „Ve stěně se sráží voda“. */
  stateWord: string;
  /** Popisky stran pod kresbou, např. „Uvnitř“ a „Venku“. */
  insideLabel: string;
  outsideLabel: string;
  /** Popisek čáry rosného bodu, např. „Rosný bod 11,1 °C“. */
  dewText: string;
  /** Popisek nad pásmem kondenzace, např. „Tady se sráží voda“. */
  zoneText?: string;
  /** Vysvětlivky čar a pásma. */
  keys: { curve: string; dew: string; zone?: string };
  /** Přístupný název seznamu vrstev, např. „Vrstvy zevnitř ven“. */
  layersLabel: string;
  caption?: ReactNode;
};

const STATE_ICON = { ok: IconOk, warn: IconWarn, block: IconBlock, info: IconInfo } as const;

// Kresba ve viewBoxu 1000 × 560: vlevo pás vzduchu uvnitř, vpravo venku, mezi nimi vrstvy v měřítku tloušťky.
// Text v SVG není; popisky jsou HTML položené v procentech (kresba má pevný poměr stran).
const W = 1000;
const H = 560;
const AIR = 110;
const X0 = AIR;
const X1 = W - AIR;
const MIN_W = 18;
const TOP = 34;
const BOTTOM = 526;

const ok = (v: number) => Number.isFinite(v);

/** Šířky vrstev: tloušťka v měřítku, tenké vrstvy (fólie, plech) aspoň MIN_W, aby byly vidět. */
function widthsFor(layers: WallLayer[]) {
  const t = layers.map((l) => (ok(l.thicknessMm) && l.thicknessMm > 0 ? l.thicknessMm : 0));
  const thin = new Set<number>();
  let k = 0;
  for (let n = 0; n <= layers.length; n++) {
    const sum = t.reduce((s, x, i) => s + (thin.has(i) ? 0 : x), 0);
    k = sum > 0 ? (X1 - X0 - thin.size * MIN_W) / sum : 0;
    let changed = false;
    t.forEach((x, i) => {
      if (!thin.has(i) && x * k < MIN_W) {
        thin.add(i);
        changed = true;
      }
    });
    if (!changed) break;
  }
  return t.map((x, i) => (thin.has(i) ? MIN_W : x * k));
}

/**
 * Řez stěnou (podpisový prvek Izolace, docs/design/STAVBA.md 4.2): vrstvy jako pásy v měřítku tloušťky s vlastním
 * vzorem, přes ně křivka teploty z rozhraní enginu, čárkovaná čára rosného bodu a šrafované pásmo, kde je teplota
 * pod rosným bodem. Hodnoty a stav v HTML nad kresbou, vrstvy v legendě pod ní. Nic nepočítá.
 */
export function WallSection({
  label,
  summary,
  layers,
  boundaryTempsC,
  insideC,
  outsideC,
  dewPointC,
  zoneMm,
  zoneKind = "condensation",
  wetBoundaries = [],
  readouts,
  state,
  stateWord,
  insideLabel,
  outsideLabel,
  dewText,
  zoneText,
  keys,
  layersLabel,
  caption,
}: WallSectionProps) {
  const uid = `cx-wall${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const widths = widthsFor(layers);
  const xs = widths.reduce<number[]>((a, w) => [...a, a[a.length - 1]! + w], [X0]);
  const xEnd = xs[xs.length - 1]!;
  const starts = layers.reduce<number[]>((a, l) => [...a, a[a.length - 1]! + Math.max(0, l.thicknessMm || 0)], [0]);
  const depthX = (mm: number) => {
    for (let i = 0; i < layers.length; i++) {
      const t = starts[i + 1]! - starts[i]!;
      if (t > 0 && mm <= starts[i + 1]! + 1e-9) return xs[i]! + (Math.max(0, mm - starts[i]!) / t) * widths[i]!;
    }
    return xEnd;
  };

  const temps = [insideC, outsideC, dewPointC, ...boundaryTempsC].filter(ok);
  const tMax0 = Math.max(...temps);
  const tMin0 = Math.min(...temps);
  const pad = Math.max(1, (tMax0 - tMin0) * 0.1);
  const tMax = tMax0 + pad;
  const tMin = tMin0 - pad;
  const Y = (t: number) => TOP + ((tMax - t) / (tMax - tMin || 1)) * (BOTTOM - TOP);

  const bt = boundaryTempsC.length === layers.length + 1 ? boundaryTempsC : [];
  const curve = bt.length
    ? [
        [0, insideC],
        [AIR * 0.5, insideC],
        ...bt.map((t, i) => [xs[i]!, t]),
        [xEnd + (W - xEnd) * 0.5, outsideC],
        [W, outsideC],
      ]
    : [];
  const path = curve.map(([x, t], i) => `${i ? "L" : "M"}${x!.toFixed(1)} ${Y(t!).toFixed(1)}`).join(" ");
  const zone = zoneMm && ok(zoneMm.from) && ok(zoneMm.to) ? { x1: depthX(zoneMm.from), x2: depthX(zoneMm.to) } : null;
  const dewY = Y(dewPointC);
  const Icon = STATE_ICON[state];

  return (
    <figure className="cx-wall">
      <div className="cx-wall__readouts">
        <p className={`cx-state cx-state--${state}`}>
          <Icon className="cx-icon" />
          <span>{stateWord}</span>
        </p>
        <dl className="cx-wall__values">
          {readouts.map((r, i) => (
            <div key={i}>
              <dt>{r.label}</dt>
              <dd className="cx-num">{r.valueText}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="cx-wall__frame">
        <svg className="cx-wall__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
          <title id={`${uid}-t`}>{label}</title>
          <desc id={`${uid}-d`}>{summary}</desc>
          <defs>
            <pattern id={`${uid}-ins`} width="40" height="28" patternUnits="userSpaceOnUse">
              <rect className="cx-wall__ins-bg" width="40" height="28" />
              <path className="cx-wall__ins-fg" d="M0 14 q10 -10 20 0 t20 0" />
            </pattern>
            <pattern id={`${uid}-board`} width="14" height="60" patternUnits="userSpaceOnUse">
              <rect className="cx-wall__board-bg" width="14" height="60" />
              <path className="cx-wall__board-fg" d="M7 0 q4 30 0 60" />
            </pattern>
            <pattern id={`${uid}-zone`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect className="cx-wall__zone-fg" width="4" height="14" />
            </pattern>
          </defs>
          <rect className="cx-wall__air cx-wall__air--in" x={0} y={TOP} width={X0} height={BOTTOM - TOP} />
          <rect className="cx-wall__air cx-wall__air--out" x={xEnd} y={TOP} width={W - xEnd} height={BOTTOM - TOP} />
          {layers.map((l, i) => (
            <rect
              key={l.id}
              className={`cx-wall__layer cx-wall__layer--${l.kind}`}
              x={xs[i]}
              y={TOP}
              width={widths[i]}
              height={BOTTOM - TOP}
              fill={l.kind === "insulation" ? `url(#${uid}-ins)` : l.kind === "board" ? `url(#${uid}-board)` : undefined}
            />
          ))}
          {zone && zone.x2 - zone.x1 > 0.5 ? (
            <rect
              className={`cx-wall__zone cx-wall__zone--${zoneKind}`}
              x={zone.x1}
              y={TOP}
              width={zone.x2 - zone.x1}
              height={BOTTOM - TOP}
              fill={zoneKind === "condensation" ? `url(#${uid}-zone)` : undefined}
            />
          ) : null}
          <line className="cx-wall__dew" x1={0} x2={W} y1={dewY} y2={dewY} />
          {path ? <path className="cx-wall__curve" d={path} /> : null}
          {bt.map((t, i) => (
            <circle key={i} className="cx-wall__point" cx={xs[i]} cy={Y(t)} r={7} />
          ))}
          {wetBoundaries
            .filter((i) => i >= 0 && i < bt.length)
            .map((i) => (
              <path
                key={`k${i}`}
                className="cx-wall__drop"
                d={`M${xs[i]!.toFixed(1)} ${(Y(bt[i]!) - 34).toFixed(1)} q-14 20 -14 30 a14 14 0 0 0 28 0 q0 -10 -14 -30 Z`}
              />
            ))}
        </svg>
        <div className="cx-wall__overlay" aria-hidden="true">
          <span
            className={`cx-wall__tag cx-wall__tag--dew${dewY < H * 0.16 ? " cx-wall__tag--below" : ""}`}
            style={{ top: `${((dewY / H) * 100).toFixed(2)}%` } as CSSProperties}
          >
            {dewText}
          </span>
          {/* Pásmo pod rosným bodem vždy sahá až k plechu, popisek proto sedí vpravo nahoře nad ním. */}
          {zone && zoneText ? <span className={`cx-wall__tag cx-wall__tag--zone cx-wall__tag--${zoneKind}`}>{zoneText}</span> : null}
        </div>
        <p className="cx-wall__sides" aria-hidden="true">
          <span>{insideLabel}</span>
          <span>{outsideLabel}</span>
        </p>
      </div>
      <ul className="cx-wall__keys" aria-hidden="true">
        <li>
          <i className="cx-wall__key cx-wall__key--curve" />
          {keys.curve}
        </li>
        <li>
          <i className="cx-wall__key cx-wall__key--dew" />
          {keys.dew}
        </li>
        {zone && keys.zone ? (
          <li>
            <i className={`cx-wall__key cx-wall__key--zone cx-wall__key--${zoneKind}`} />
            {keys.zone}
          </li>
        ) : null}
      </ul>
      <ol className="cx-wall__layers" aria-label={layersLabel}>
        {layers.map((l) => (
          <li key={l.id}>
            <i className={`cx-wall__swatch cx-wall__swatch--${l.kind}`} aria-hidden="true" />
            <span>{l.label}</span>
            {l.detailText ? <b className="cx-num">{l.detailText}</b> : null}
          </li>
        ))}
      </ol>
      {caption ? <figcaption className="cx-wall__caption">{caption}</figcaption> : null}
    </figure>
  );
}
