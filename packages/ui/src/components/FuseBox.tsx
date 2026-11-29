import { useId, type ReactNode } from "react";

export type FuseSlot = {
  id: string;
  /** Krátký název okruhu do slotu (do 9 znaků, delší se zalomí), např. „Lednice“. */
  title: string;
  /** Hodnota pojistky už naformátovaná, např. „15 A“ (z enginu). */
  valueText: string;
  /** Ikona skupiny (dekorativní). */
  icon?: ReactNode;
  /** Celý popis slovy pro čtečku, např. „Okruh Lednice, pojistka 15 A, 45 W“. */
  description: string;
  /** Klepnutí na slot (např. posun na kartu okruhu a fokus na ni). Bez něj je slot jen obrázek s popisem. */
  onSelect?: () => void;
};

export type FuseBoxProps = {
  /** Přístupný název seznamu, např. „Pojistková skříňka“. */
  label: string;
  /** Počítadlo nad skříňkou, např. „Okruhů: 6 z 16“. */
  countText: string;
  /** Počet slotů skříňky (např. 16). Okruhy navíc se ukážou za ním v barvě varování. */
  capacity: number;
  /** Text volného slotu, např. „volno“. */
  emptyText: string;
  slots: FuseSlot[];
};

/**
 * Pojistková skříňka jako mřížka slotů: obsazený slot (ikona, hodnota pojistky, krátký název), volné sloty
 * s přerušovaným okrajem. Seznam (role="list") obsahuje jen obsazené sloty s celým popisem slovy, volné jsou
 * jen obrázek (počet nese počítadlo). 4 × 4 v úzkém kontejneru, 8 × 2 od 38 rem. Nový slot naběhne za 200 ms.
 */
export function FuseBox({ label, countText, capacity, emptyText, slots }: FuseBoxProps) {
  const uid = `cx-fb${useId().replace(/:/g, "")}`;
  const cap = Math.max(0, Math.floor(capacity));
  const empty = Math.max(0, cap - slots.length);
  return (
    <div className="cx-fusebox">
      <p className="cx-fusebox__count" id={`${uid}-c`}>
        {countText}
      </p>
      <ul className="cx-fusebox__grid" role="list" aria-label={label} aria-describedby={`${uid}-c`}>
        {slots.map((s, i) => {
          const cls = `cx-slot cx-slot--full${i >= cap ? " cx-slot--over" : ""}`;
          const inner = (
            <>
              <span className="cx-slot__face" aria-hidden="true">
                {s.icon ? <span className="cx-slot__icon">{s.icon}</span> : null}
                <b className="cx-slot__value cx-num">{s.valueText}</b>
                <span className="cx-slot__title">{s.title}</span>
              </span>
              <span className="cx-visually-hidden">{s.description}</span>
            </>
          );
          return (
            <li key={s.id}>
              {s.onSelect ? (
                <button type="button" className={cls} onClick={s.onSelect}>
                  {inner}
                </button>
              ) : (
                <span className={cls}>{inner}</span>
              )}
            </li>
          );
        })}
        {Array.from({ length: empty }, (_, i) => (
          <li key={`volno-${slots.length + i}`} aria-hidden="true">
            <span className="cx-slot cx-slot--empty">{emptyText}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
