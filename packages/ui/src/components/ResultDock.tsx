import { useEffect, useState, type ReactNode } from "react";
import { IconBlock, IconInfo, IconOk, IconWarn } from "../icons.tsx";

export type ResultDockProps = {
  /** id prvku s výsledkem. Lišta se ukáže, když je mimo obrazovku; tlačítko na něj posune a dá fokus jeho nadpisu. */
  targetId: string;
  /** id oblasti, ve které má lišta smysl (zadání kalkulačky). Mimo ni (komiks, lekce, patička) se lišta schová. */
  scopeId?: string;
  /** Přístupný název lišty, např. „Výsledek“. */
  label: string;
  /** Stav: barva, ikona a slovo (nikdy jen barva). */
  kind: "ok" | "warn" | "block" | "info";
  /** Slovo stavu, např. „Zadní náprava přetížená“. */
  word: ReactNode;
  /** Hlavní číslo už naformátované, např. „1 702 / 1 650 kg“. */
  value?: ReactNode;
  /** Text tlačítka, např. „Ukázat“. */
  actionLabel: string;
  /** Přístupný název tlačítka, např. „Ukázat výsledek“ (obsahuje viditelný text). */
  actionAria?: string;
};

const ICON = { ok: IconOk, warn: IconWarn, block: IconBlock, info: IconInfo } as const;

/**
 * Lišta výsledku na mobilu (docs/design/STAVBA.md, oddíl 2): když výsledek odroluje z obrazovky, dole se ukáže
 * lišta se stavem a hlavním číslem a tlačítkem, které na výsledek vrátí. Nekreslí se od 64 rem šířky a při výšce
 * okna pod 34 rem (zvětšení 200 %, telefon na šířku). Na svém místě nechává stejně vysoký okraj, nic nezakryje.
 * Nic se nezavírá samo; schovaná lišta je `inert` (nejde na ni fokus ani ji nečte čtečka).
 */
export function ResultDock({ targetId, scopeId, label, kind, word, value, actionLabel, actionAria }: ResultDockProps) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || typeof IntersectionObserver === "undefined") return;
    const scope = scopeId ? document.getElementById(scopeId) : null;
    let targetVisible = true;
    let scopeVisible = !scope;
    const update = () => setShown(!targetVisible && scopeVisible);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === target) targetVisible = e.isIntersecting;
        if (e.target === scope) scopeVisible = e.isIntersecting;
      }
      update();
    });
    io.observe(target);
    if (scope) io.observe(scope);
    return () => io.disconnect();
  }, [targetId, scopeId]);

  const show = () => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const focus = (target.querySelector("[data-dock-focus], h2, h3") as HTMLElement | null) ?? target;
    if (!focus.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(focus.tagName)) focus.setAttribute("tabindex", "-1");
    focus.focus({ preventScroll: true });
  };

  const Icon = ICON[kind];
  return (
    <>
      <div className="cx-dock__spacer" aria-hidden="true" />
      <div className={`cx-dock cx-dock--${kind}${shown ? " cx-dock--shown" : ""}`} role="region" aria-label={label} inert={!shown}>
        <p className="cx-dock__state">
          <Icon className="cx-icon" />
          <span className="cx-dock__word">{word}</span>
          {value ? <b className="cx-dock__value cx-num">{value}</b> : null}
        </p>
        <button type="button" className="cx-btn cx-btn--secondary cx-dock__btn" onClick={show} aria-label={actionAria}>
          <span>{actionLabel}</span>
        </button>
      </div>
    </>
  );
}
