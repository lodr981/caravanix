import { useId, type CSSProperties, type ReactNode } from "react";
import { IconBlock, IconInfo, IconOk, IconWarn } from "../icons.tsx";

/** Stav nápravy: z kontrol enginu (blok, varování, ok), nebo info, když nejde porovnat (bez vážení, bez meze v TP). */
export type AxleState = "ok" | "warn" | "block" | "info";

export type AxleReadout = {
  /** Název nápravy, např. „Přední náprava“. */
  label: string;
  /** Zatížení nápravy [kg] z enginu (vážení + položky); null = nezjištěno (základ jen z TP, bez vážení). */
  loadKg: number | null;
  /** Kolik z toho přidaly položky [kg] (engine, např. `pridanoPredniKg`); kreslí se mědí nad vážením, záporné = odlehčení. */
  addedKg?: number;
  /** Dovolené zatížení nápravy z TP [kg]; null = TP ho neuvádí. */
  limitKg: number | null;
  state: AxleState;
  /** Slovo stavu, např. „V mezích“, „Přetíženo“, „Nezjištěno“. Povinné: stav nikdy jen barvou. */
  stateWord: string;
  /** Hlavní hodnota už naformátovaná, např. „1 694 kg“ nebo „–“. */
  valueText: string;
  /** Druhý řádek, např. „mez 1 850 kg · rezerva 156 kg“. */
  detailText?: ReactNode;
};

export type AxleItem = {
  id: string;
  /** Poloha těžiště od přední nápravy dozadu [mm], stejné číslo, jaké dostal engine; záporná = před přední nápravou. */
  positionMm: number;
  /** Krátký název do legendy, např. „Voda“. */
  label: string;
  /** Hodnota do legendy, např. „100 kg“. */
  valueText: string;
  /** Celý popis pro čtečku, např. „Voda 100 kg, 2,3 m za přední nápravou; přední +43 kg, zadní +57 kg“. */
  description: string;
  /** Ikona do značky (dekorativní). Bez ní značka ukáže `mark`. */
  icon?: ReactNode;
  /** Krátký znak do značky bez ikony, např. pořadové číslo „4“. */
  mark?: string;
};

export type AxleLoadViewProps = {
  /** Přístupný název obrázku, např. „Boční pohled: zatížení náprav“. */
  label: string;
  /** Celý výsledek slovy pro čtečku (popis obrázku). */
  summary: string;
  /** Rozvor z TP [mm] (vstup enginu). */
  wheelbaseMm: number;
  front: AxleReadout;
  rear: AxleReadout;
  items: AxleItem[];
  /** Přístupný název seznamu položek, např. „Co vezete“. */
  itemsLabel: string;
  /** Zvýrazněná položka (právě upravovaná na stránce). */
  activeId?: string;
  /** Vysvětlivky dílů sloupce. Bez nich se legenda sloupců nekreslí. */
  keys?: { base: string; added: string; over: string; limit: string };
  /** Text pod obrázkem, např. „Rozvor 4 035 mm. Polohy jsou v měřítku, obrys vozu je schematický.“ */
  caption?: ReactNode;
  /** Převisy pro kresbu [mm]. Bez nich schematicky čtvrtina a třetina rozvoru (jen tvar obrysu, nic se z nich nepočítá). */
  frontOverhangMm?: number;
  rearOverhangMm?: number;
};

const STATE_ICON = { ok: IconOk, warn: IconWarn, block: IconBlock, info: IconInfo } as const;

// Kresba ve viewBoxu 1000 × 560: nahoře pásmo sloupců, pod ním vůz. V kresbě není žádný text (při 360 px by
// byl pod 15 px); hodnoty jsou v HTML nad kresbou, značky položek v HTML pod ní. Tahy mají pevnou šířku v px.
const W = 1000;
const H = 560;
const PAD = 28;
const COL_BASE = 214;
const COL_MAX = 200;
/** Mez z TP sedí v 80 % výšky sloupce, přetížení do +25 % se vejde celé (víc se zalomí značkou). */
const LIMIT_AT = 0.8;
const COL_W = 52;
const GROUND = 540;
const ROOF_MIN_Y = 236;
/** Schematická výška obrysu [mm]; kresba se svisle stlačí, aby se vešla (vodorovně je v měřítku). */
const BODY_MM = 2600;
const FLOOR_MM = 600;
const PIN_MM = 1150;
const WHEEL_MM = 340;
/** Značka položky potřebuje na úzkém displeji asi 14 % šířky; bližší položky jdou do další řady. */
const LANE_GAP = 14;
const MAX_LANES = 4;

const ok = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Řady značek: položky podle polohy zleva, každá do nejnižší řady, kde nepřekryje předchozí. */
function lanesFor(xs: { id: string; x: number }[]) {
  const last: number[] = [];
  const lane = new Map<string, number>();
  for (const it of [...xs].sort((a, b) => a.x - b.x)) {
    let l = last.findIndex((x) => it.x - x >= LANE_GAP);
    if (l < 0) l = last.length < MAX_LANES ? last.length : last.indexOf(Math.min(...last));
    last[l] = it.x;
    lane.set(it.id, l);
  }
  return { lane, count: Math.max(1, last.length) };
}

/**
 * Boční pohled na dodávku z dat (podpisový prvek stránky Hmotnost a nápravy): kola v místě rozvoru, položky jako
 * značky v místě své polohy, nad každou nápravou sloupec zatížení vůči mezi z TP (vážení šedě, položky mědí, nad
 * mezí šrafa barvy bloku) a nad ním stav barvou, ikonou a slovem. Nic nepočítá: zatížení, meze a texty dává stránka
 * z enginu; komponenta jen převádí kilogramy a milimetry na kresbu.
 */
export function AxleLoadView({
  label,
  summary,
  wheelbaseMm,
  front,
  rear,
  items,
  itemsLabel,
  activeId,
  keys,
  caption,
  frontOverhangMm,
  rearOverhangMm,
}: AxleLoadViewProps) {
  const uid = `cx-axv${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const wb = ok(wheelbaseMm) && wheelbaseMm > 0 ? wheelbaseMm : 1;
  const fo = ok(frontOverhangMm) && frontOverhangMm > 0 ? frontOverhangMm : wb * 0.25;
  const ro = ok(rearOverhangMm) && rearOverhangMm > 0 ? rearOverhangMm : wb * 0.32;
  const pos = items.map((i) => i.positionMm).filter(ok);
  const start = Math.min(-fo, ...pos.map((p) => p - 250));
  const end = Math.max(wb + ro, ...pos.map((p) => p + 250));
  const s = (W - 2 * PAD) / (end - start);
  const sy = Math.min(s, (GROUND - ROOF_MIN_Y) / BODY_MM);
  const X = (mm: number) => PAD + (mm - start) * s;
  const Y = (mm: number) => GROUND - mm * sy;
  const P = (mm: number, up: number) => `${X(mm).toFixed(1)} ${Y(up).toFixed(1)}`;

  // Obrys vozu (schematický, kabina vlevo): podběhy jsou kružnice kolem kol, ostatní tvary podle převisů.
  const F = -fo;
  const R = wb + ro;
  const xb = F + 0.62 * fo;
  const xt = xb + 720;
  const archR = 410 * sy;
  const archDx = 400 * sy;
  const arch = (ax: number) =>
    `L${(X(ax) + archDx).toFixed(1)} ${Y(430).toFixed(1)} A${archR.toFixed(1)} ${archR.toFixed(1)} 0 0 0 ${(X(ax) - archDx).toFixed(1)} ${Y(430).toFixed(1)}`;
  const body = [
    `M${P(F, 430)}`,
    `L${P(F, 900)}`,
    `Q${P(F, 1020)} ${P(F + 150, 1040)}`,
    `L${P(xb, 1150)}`,
    `L${P(xt, 2150)}`,
    `Q${P(xt + 80, 2470)} ${P(xt + 350, 2490)}`,
    `L${P(R - 150, 2500)}`,
    `Q${P(R, 2500)} ${P(R, 2350)}`,
    `L${P(R, 520)}`,
    `Q${P(R, 430)} ${P(R - 90, 430)}`,
    arch(wb),
    arch(0),
    "Z",
  ].join(" ");
  const okno = [P(xb + 150, 1300), P(xt + 30, 2080), P(xt + 420, 2080), P(xt + 420, 1300)].join(" ");

  // Sloupce: společné měřítko pro obě nápravy (mez z TP v 80 % výšky; bez mezí podle většího zatížení).
  const limits = [front.limitKg, rear.limitKg].filter((v): v is number => ok(v) && v > 0);
  const loads = [front, rear].flatMap((a) => (ok(a.loadKg) ? [a.loadKg, a.loadKg - (a.addedKg ?? 0)] : [])).filter((v) => v > 0);
  const ref = limits.length ? Math.max(...limits) / LIMIT_AT : loads.length ? Math.max(...loads) / LIMIT_AT : 1;
  const hk = (kg: number) => (Math.max(0, kg) / ref) * COL_MAX;
  const cy = (kg: number) => COL_BASE - Math.min(COL_MAX, hk(kg));

  const column = (a: AxleReadout, ax: number, key: string) => {
    const cx = X(ax);
    const x0 = cx - COL_W / 2;
    const rect = (from: number, to: number, cls: string, extra?: object) => {
      const y1 = cy(Math.max(from, to));
      const y2 = cy(Math.min(from, to));
      return y2 - y1 > 0.5 ? <rect className={cls} x={x0} y={y1} width={COL_W} height={y2 - y1} {...extra} /> : null;
    };
    const lim = ok(a.limitKg) && a.limitKg > 0 ? a.limitKg : null;
    const load = ok(a.loadKg) ? a.loadKg : null;
    const added = ok(a.addedKg) ? a.addedKg : 0;
    const over = load !== null && lim !== null && load > lim;
    return (
      <g key={key} className="cx-axv__col">
        <line className="cx-axv__axle" x1={cx} x2={cx} y1={COL_BASE} y2={Y(WHEEL_MM)} />
        {lim !== null ? rect(0, lim, "cx-axv__room") : load === null ? rect(0, ref * 0.5, "cx-axv__room") : null}
        {load !== null ? (
          <>
            {added >= 0 ? (
              <>
                {rect(0, load - added, "cx-axv__base")}
                {rect(load - added, load, "cx-axv__added")}
              </>
            ) : (
              <>
                {rect(0, load, "cx-axv__base")}
                {rect(load, load - added, "cx-axv__relief")}
              </>
            )}
            {over ? rect(lim, load, "cx-axv__over", { fill: `url(#${uid}-over)` }) : null}
            {hk(load) > COL_MAX ? (
              <path className="cx-axv__break" d={`M${x0} ${COL_BASE - COL_MAX + 14} l${COL_W} -10 M${x0} ${COL_BASE - COL_MAX + 24} l${COL_W} -10`} />
            ) : null}
          </>
        ) : null}
        {lim !== null ? (
          <line className={`cx-axv__limit${over ? " cx-axv__limit--over" : ""}`} x1={x0 - 14} x2={x0 + COL_W + 14} y1={cy(lim)} y2={cy(lim)} />
        ) : null}
        <line className="cx-axv__colbase" x1={x0 - 6} x2={x0 + COL_W + 6} y1={COL_BASE} y2={COL_BASE} />
      </g>
    );
  };

  // Hodnoty nad sloupci: co nejširší (nejvýš 46 %), vycentrované nad nápravou, nesmí se překrýt.
  const pf = (X(0) / W) * 100;
  const pr = (X(wb) / W) * 100;
  let rw = 46;
  let mf = 0;
  let mr = 0;
  let fits = false;
  for (; rw >= 30; rw -= 2) {
    mf = clamp(pf - rw / 2, 0, 100 - rw);
    mr = clamp(pr - rw / 2, 0, 100 - rw);
    if (mr >= mf + rw) {
      fits = true;
      break;
    }
  }

  const readout = (a: AxleReadout, m: number, key: string) => {
    const Icon = STATE_ICON[a.state];
    return (
      <div key={key} className={`cx-axv__readout cx-axv__readout--${a.state}`} style={{ "--cx-axv-m": `${m}%` } as CSSProperties}>
        <p className="cx-axv__state">
          <Icon className="cx-icon" />
          <span>{a.stateWord}</span>
        </p>
        <p className="cx-axv__axlename">{a.label}</p>
        <p className="cx-axv__value cx-num">{a.valueText}</p>
        {a.detailText ? <p className="cx-axv__detail">{a.detailText}</p> : null}
      </div>
    );
  };

  const placed = items.filter((i) => ok(i.positionMm)).map((i) => ({ ...i, x: (X(i.positionMm) / W) * 100 }));
  const { lane, count } = lanesFor(placed);
  const mark = (i: AxleItem) => i.icon ?? <span className="cx-num">{i.mark ?? ""}</span>;

  return (
    <figure className="cx-axv">
      <div
        className={`cx-axv__readouts${fits ? "" : " cx-axv__readouts--stack"}`}
        style={{ "--cx-axv-w": `${rw}%` } as CSSProperties}
      >
        {readout(front, mf, "f")}
        {readout(rear, mr, "r")}
      </div>
      <div className="cx-axv__frame">
        <svg className="cx-axv__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
          <title id={`${uid}-t`}>{label}</title>
          <desc id={`${uid}-d`}>{summary}</desc>
          <defs>
            <pattern id={`${uid}-over`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect className="cx-axv__over-bg" width="12" height="12" />
              <rect className="cx-axv__over-fg" width="6" height="12" />
            </pattern>
          </defs>
          <line className="cx-axv__ground" x1={0} x2={W} y1={GROUND} y2={GROUND} />
          <path className="cx-axv__body" d={body} />
          <polygon className="cx-axv__glass" points={okno} />
          <line className="cx-axv__floor" x1={X(xt + 460)} x2={X(R - 60)} y1={Y(FLOOR_MM)} y2={Y(FLOOR_MM)} />
          {[0, wb].map((ax) => (
            <g key={ax} className="cx-axv__wheel">
              <circle cx={X(ax)} cy={Y(WHEEL_MM)} r={WHEEL_MM * sy} />
              <circle className="cx-axv__hub" cx={X(ax)} cy={Y(WHEEL_MM)} r={WHEEL_MM * 0.4 * sy} />
            </g>
          ))}
          {column(front, 0, "f")}
          {column(rear, wb, "r")}
          {placed.map((i) => (
            <g
              key={i.id}
              className={`cx-axv__pin${i.id === activeId ? " cx-axv__pin--active" : ""}`}
              style={{ transform: `translateX(${X(i.positionMm).toFixed(1)}px)` }}
            >
              <line className="cx-axv__lead" x1={0} x2={0} y1={Y(FLOOR_MM)} y2={H} />
              <line className="cx-axv__stem" x1={0} x2={0} y1={Y(FLOOR_MM)} y2={Y(PIN_MM)} />
              <circle className="cx-axv__head" cx={0} cy={Y(PIN_MM)} r={9} />
            </g>
          ))}
        </svg>
        <div className="cx-axv__track" style={{ "--cx-axv-lanes": count } as CSSProperties} aria-hidden="true">
          {placed.map((i) => (
            <span
              key={i.id}
              className={`cx-axv__mark${i.id === activeId ? " cx-axv__mark--active" : ""}`}
              style={{ "--cx-axv-x": `${i.x.toFixed(2)}%`, "--cx-axv-lane": lane.get(i.id) ?? 0 } as CSSProperties}
            >
              {mark(i)}
            </span>
          ))}
        </div>
      </div>
      {keys ? (
        <ul className="cx-axv__keys" aria-hidden="true">
          <li>
            <i className="cx-axv__key cx-axv__key--base" />
            {keys.base}
          </li>
          <li>
            <i className="cx-axv__key cx-axv__key--added" />
            {keys.added}
          </li>
          <li>
            <i className="cx-axv__key cx-axv__key--over" />
            {keys.over}
          </li>
          <li>
            <i className="cx-axv__key cx-axv__key--limit" />
            {keys.limit}
          </li>
        </ul>
      ) : null}
      {items.length ? (
        <ol className="cx-axv__items" aria-label={itemsLabel}>
          {items.map((i) => (
            <li key={i.id} className={`cx-axv__item${i.id === activeId ? " cx-axv__item--active" : ""}`}>
              <span className="cx-axv__mark cx-axv__mark--legend" aria-hidden="true">
                {mark(i)}
              </span>
              <span className="cx-axv__itemtext" aria-hidden="true">
                <span>{i.label}</span> <b className="cx-num">{i.valueText}</b>
              </span>
              <span className="cx-visually-hidden">{i.description}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {caption ? <figcaption className="cx-axv__caption">{caption}</figcaption> : null}
    </figure>
  );
}
