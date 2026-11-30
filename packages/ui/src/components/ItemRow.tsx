import { useId, type ReactNode } from "react";
import { IconArrowRight } from "../icons.tsx";

type Action = {
  /** Viditelný text tlačítka, např. „Upravit“. */
  label: string;
  /** Přístupný název s viditelným textem na začátku, např. „Upravit: Voda“. */
  aria?: string;
  onClick: () => void;
  /** Nedostupné (např. „Výš“ u první vrstvy). Zůstane zaostřitelné, fokus nespadne. */
  disabled?: boolean;
};

export type ItemRowProps = {
  /** Ikona položky (dekorativní). */
  icon?: ReactNode;
  title: ReactNode;
  /** Druhý řádek, např. „75 kg · 0,4 m za přední nápravou“. */
  meta?: ReactNode;
  /** Hodnota vpravo (z enginu), např. „přední +62 · zadní +13 kg“. */
  value?: ReactNode;
  /** Štítky (`Badge`). */
  badges?: ReactNode;
  /** Prvek před ikonou, např. zaškrtávátko „Počítat“. */
  leading?: ReactNode;
  /** Zašedlý řádek (např. „už zváženo“); slovo stavu `mutedText` je povinné, nikdy jen barva. */
  muted?: boolean;
  mutedText?: ReactNode;
  /** Otevřený editor pod řádkem (`children`). */
  expanded?: boolean;
  /** Tlačítko „Upravit / Zavřít“ (přepíná `expanded`). */
  toggle?: Action & { closeLabel?: string };
  remove?: Action;
  moveUp?: Action;
  moveDown?: Action;
  children?: ReactNode;
};

const button = (a: Action, cls: string, extra?: { icon?: ReactNode; expanded?: boolean; controls?: string; label?: string }) => (
  <button
    type="button"
    className={`cx-btn cx-btn--quiet ${cls}`}
    aria-label={a.aria ? (extra?.label && extra.label !== a.label ? a.aria.replace(a.label, extra.label) : a.aria) : undefined}
    aria-disabled={a.disabled || undefined}
    aria-expanded={extra?.expanded}
    aria-controls={extra?.controls}
    onClick={a.disabled ? undefined : a.onClick}
  >
    {extra?.icon}
    <span>{extra?.label ?? a.label}</span>
  </button>
);

/**
 * Kompaktní řádek seznamu (věc v hmotnosti, vrstva stěny, později spotřebič): ikona, název, druhý řádek, hodnota,
 * štítky a tlačítka s textem (Upravit, Odebrat, Výš, Níž). Editor se otevírá pod řádkem, ne v modálním okně.
 * Pořadí se mění tlačítky, ne tažením. Na úzkém řádku jdou tlačítka pod text, nic se neposouvá do strany.
 */
export function ItemRow({ icon, title, meta, value, badges, leading, muted, mutedText, expanded, toggle, remove, moveUp, moveDown, children }: ItemRowProps) {
  const bodyId = `cx-row${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hasActions = toggle || remove || moveUp || moveDown;
  return (
    <div className={`cx-row${muted ? " cx-row--muted" : ""}${expanded ? " cx-row--open" : ""}`}>
      <div className="cx-row__main">
        {leading ? <span className="cx-row__leading">{leading}</span> : null}
        {icon ? (
          <span className="cx-row__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div className="cx-row__text">
          <p className="cx-row__title">{title}</p>
          {meta ? <p className="cx-row__meta">{meta}</p> : null}
          {muted && mutedText ? <p className="cx-row__muted">{mutedText}</p> : null}
          {badges ? <div className="cx-badges">{badges}</div> : null}
        </div>
        {value ? <p className="cx-row__value cx-num">{value}</p> : null}
      </div>
      {hasActions ? (
        <div className="cx-row__actions">
          {moveUp ? button(moveUp, "cx-row__move", { icon: <IconArrowRight className="cx-icon cx-row__up" /> }) : null}
          {moveDown ? button(moveDown, "cx-row__move", { icon: <IconArrowRight className="cx-icon cx-row__down" /> }) : null}
          {toggle
            ? button(toggle, "cx-row__toggle", { expanded: !!expanded, controls: expanded ? bodyId : undefined, label: expanded && toggle.closeLabel ? toggle.closeLabel : toggle.label })
            : null}
          {remove ? button(remove, "cx-row__remove") : null}
        </div>
      ) : null}
      {expanded && children ? (
        <div className="cx-row__body" id={bodyId}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
