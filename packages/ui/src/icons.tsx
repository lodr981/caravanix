// Ikony design systému. Vždy dekorativní (aria-hidden): ikona se nikdy nepoužívá bez textu.
//
// Základ je Phosphor Icons, řez Bold (MIT, © 2023 Phosphor Icons, licence v LICENSE-phosphor.txt vedle tohoto
// souboru; evidence v docs/licence/EVIDENCE.md). Cesty jsou zkopírované z @phosphor-icons/core 2.1.1
// (assets/bold), bez závislosti. Bold má na mřížce 256 tah 24 jednotek, tedy 2,25 px na mřížce 24.
// Vlastní ikony oboru (baterie, booster, MPPT, pojistka, měnič, lednice, kabel) a spotřebiče, které Phosphor
// nemá (bojler, topení, vařiče, čerpadlo, mikrovlnka, konvice, odvlhčovač, CPAP, antény, deka, klimatizace,
// plynová lahev, chladicí box, bodovka, LED pásek, zásuvky, vyhřívání nádrže, hlásič, fritéza) a ikony Stavby
// (hmotnost, voda, izolace, vybavení vozu) jsou kreslené na mřížce 24 stejným tahem 2,25 se zaoblenými konci a rohy, s okrajem asi 2 px jako Phosphor.
// Malé symboly paliva (kapka, plamen) uvnitř obrysu jsou plné, bez tahu, aby si zachovaly špičku.
import type { ReactElement, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const common = { "aria-hidden": true, focusable: "false", width: 24, height: 24 } as const;

/** Vlastní ikona oboru: tah na mřížce 24. */
const base = (props: IconProps, children: ReactElement | ReactElement[]) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.25}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...common}
    {...props}
  >
    {children}
  </svg>
);

/** Ikona Phosphor Bold: vyplněný obrys na mřížce 256. */
const ph = (d: string) => (props: IconProps) => (
  <svg viewBox="0 0 256 256" fill="currentColor" {...common} {...props}>
    <path d={d} />
  </svg>
);

// ---------- Phosphor Bold (MIT) ----------

/** Stav OK: kruh s fajfkou (check-circle). */
export const IconOk = ph(
  "M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z",
);
/** Varování: trojúhelník s vykřičníkem (warning). */
export const IconWarn = ph(
  "M240.26,186.1,152.81,34.23h0a28.74,28.74,0,0,0-49.62,0L15.74,186.1a27.45,27.45,0,0,0,0,27.71A28.31,28.31,0,0,0,40.55,228h174.9a28.31,28.31,0,0,0,24.79-14.19A27.45,27.45,0,0,0,240.26,186.1Zm-20.8,15.7a4.46,4.46,0,0,1-4,2.2H40.55a4.46,4.46,0,0,1-4-2.2,3.56,3.56,0,0,1,0-3.73L124,46.2a4.77,4.77,0,0,1,8,0l87.44,151.87A3.56,3.56,0,0,1,219.46,201.8ZM116,136V104a12,12,0,0,1,24,0v32a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,176Z",
);
/** Blok: osmiúhelník s vykřičníkem (warning-octagon), tvarem odlišný od varování. */
export const IconBlock = ph(
  "M116,132V80a12,12,0,0,1,24,0v52a12,12,0,0,1-24,0ZM236,91.55v72.9a19.86,19.86,0,0,1-5.86,14.14l-51.55,51.55A19.85,19.85,0,0,1,164.45,236H91.55a19.85,19.85,0,0,1-14.14-5.86L25.86,178.59A19.86,19.86,0,0,1,20,164.45V91.55a19.86,19.86,0,0,1,5.86-14.14L77.41,25.86A19.85,19.85,0,0,1,91.55,20h72.9a19.85,19.85,0,0,1,14.14,5.86l51.55,51.55A19.86,19.86,0,0,1,236,91.55Zm-24,1.66L162.79,44H93.21L44,93.21v69.58L93.21,212h69.58L212,162.79ZM128,156a16,16,0,1,0,16,16A16,16,0,0,0,128,156Z",
);
export const IconInfo = ph(
  "M108,84a16,16,0,1,1,16,16A16,16,0,0,1,108,84Zm128,44A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Zm-72,36.68V132a20,20,0,0,0-20-20,12,12,0,0,0-4,23.32V168a20,20,0,0,0,20,20,12,12,0,0,0,4-23.32Z",
);
export const IconShare = ph(
  "M176,156a43.78,43.78,0,0,0-29.09,11L106.1,140.8a44.07,44.07,0,0,0,0-25.6L146.91,89a43.83,43.83,0,1,0-13-20.17L93.09,95a44,44,0,1,0,0,65.94L133.9,187.2A44,44,0,1,0,176,156Zm0-120a20,20,0,1,1-20,20A20,20,0,0,1,176,36ZM64,148a20,20,0,1,1,20-20A20,20,0,0,1,64,148Zm112,72a20,20,0,1,1,20-20A20,20,0,0,1,176,220Z",
);
export const IconLink = ph(
  "M117.18,188.74a12,12,0,0,1,0,17l-5.12,5.12A58.26,58.26,0,0,1,70.6,228h0A58.62,58.62,0,0,1,29.14,127.92L63.89,93.17a58.64,58.64,0,0,1,98.56,28.11,12,12,0,1,1-23.37,5.44,34.65,34.65,0,0,0-58.22-16.58L46.11,144.89A34.62,34.62,0,0,0,70.57,204h0a34.41,34.41,0,0,0,24.49-10.14l5.11-5.12A12,12,0,0,1,117.18,188.74ZM226.83,45.17a58.65,58.65,0,0,0-82.93,0l-5.11,5.11a12,12,0,0,0,17,17l5.12-5.12a34.63,34.63,0,1,1,49,49L175.1,145.86A34.39,34.39,0,0,1,150.61,156h0a34.63,34.63,0,0,1-33.69-26.72,12,12,0,0,0-23.38,5.44A58.64,58.64,0,0,0,150.56,180h.05a58.28,58.28,0,0,0,41.47-17.17l34.75-34.75a58.62,58.62,0,0,0,0-82.91Z",
);
export const IconSun = ph(
  "M116,36V20a12,12,0,0,1,24,0V36a12,12,0,0,1-24,0Zm80,92a68,68,0,1,1-68-68A68.07,68.07,0,0,1,196,128Zm-24,0a44,44,0,1,0-44,44A44.05,44.05,0,0,0,172,128ZM51.51,68.49a12,12,0,1,0,17-17l-12-12a12,12,0,0,0-17,17Zm0,119-12,12a12,12,0,0,0,17,17l12-12a12,12,0,1,0-17-17ZM196,72a12,12,0,0,0,8.49-3.51l12-12a12,12,0,0,0-17-17l-12,12A12,12,0,0,0,196,72Zm8.49,115.51a12,12,0,0,0-17,17l12,12a12,12,0,0,0,17-17ZM48,128a12,12,0,0,0-12-12H20a12,12,0,0,0,0,24H36A12,12,0,0,0,48,128Zm80,80a12,12,0,0,0-12,12v16a12,12,0,0,0,24,0V220A12,12,0,0,0,128,208Zm108-92H220a12,12,0,0,0,0,24h16a12,12,0,0,0,0-24Z",
);
export const IconMoon = ph(
  "M236.37,139.4a12,12,0,0,0-12-3A84.07,84.07,0,0,1,119.6,31.59a12,12,0,0,0-15-15A108.86,108.86,0,0,0,49.69,55.07,108,108,0,0,0,136,228a107.09,107.09,0,0,0,64.93-21.69,108.86,108.86,0,0,0,38.44-54.94A12,12,0,0,0,236.37,139.4Zm-49.88,47.74A84,84,0,0,1,68.86,69.51,84.93,84.93,0,0,1,92.27,48.29Q92,52.13,92,56A108.12,108.12,0,0,0,200,164q3.87,0,7.71-.27A84.79,84.79,0,0,1,186.49,187.14Z",
);
export const IconMinus = ph("M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z");
export const IconPlus = ph(
  "M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z",
);
/** Hledání (magnifying-glass, bold). */
export const IconSearch = ph(
  "M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z",
);
export const IconArrowRight = ph(
  "M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z",
);
/** Solární panel se sluncem (solar-panel). */
export const IconSolarPanel = ph(
  "M32,100A12,12,0,0,1,44,88h8a12,12,0,0,1,0,24H44A12,12,0,0,1,32,100Zm96-64a12,12,0,0,0,12-12V16a12,12,0,0,0-24,0v8A12,12,0,0,0,128,36ZM65.77,54.74a12,12,0,1,0,17-17l-5.66-5.65a12,12,0,0,0-17,17Zm116,3.52a12,12,0,0,0,8.49-3.52l5.65-5.65a12,12,0,0,0-17-17l-5.66,5.65a12,12,0,0,0,8.49,20.49ZM192,100a12,12,0,0,0,12,12h8a12,12,0,0,0,0-24h-8A12,12,0,0,0,192,100ZM88,112a12,12,0,0,0,12-12,28,28,0,0,1,56,0,12,12,0,0,0,24,0,52,52,0,0,0-104,0A12,12,0,0,0,88,112ZM242.36,222.05A12,12,0,0,1,232,228H24a12,12,0,0,1-10.45-17.9l43-76A12,12,0,0,1,67,128H189a12,12,0,0,1,10.45,6.1l43,76A12,12,0,0,1,242.36,222.05ZM182,152H140v12h48.82ZM74,152l-6.78,12H116V152ZM44.57,204H116V188H53.61Zm166.86,0-9-16H140v16Z",
);
/** Zásuvka 230 V / spotřebič (plug). */
export const IconPlug = ph(
  "M240.49,63.51a12,12,0,0,0-17,0L192,95,161,64l31.52-31.51a12,12,0,0,0-17-17L144,47,120.49,23.51a12,12,0,1,0-17,17L107,44,56.89,94.14a44,44,0,0,0,0,62.23l12.88,12.88L23.51,215.51a12,12,0,0,0,17,17l46.26-46.26,12.88,12.88a44,44,0,0,0,62.23,0L212,149l3.51,3.52a12,12,0,0,0,17-17L209,112l31.52-31.51A12,12,0,0,0,240.49,63.51Zm-95.6,118.63a20,20,0,0,1-28.29,0L73.86,139.4a20,20,0,0,1,0-28.29L124,61l71,71Z",
);
/** Dodávka (van). */
export const IconVan = ph(
  "M253.11,104.18,207.54,51.09A19.94,19.94,0,0,0,192.26,44H32A20,20,0,0,0,12,64V176a20,20,0,0,0,20,20H46.06a36,36,0,0,0,67.88,0h40.12a36,36,0,0,0,67.88,0H236a20,20,0,0,0,20-20V112A12.05,12.05,0,0,0,253.11,104.18ZM217.89,100H176V68h14.42ZM104,100V68h48v32ZM80,68v32H36V68Zm0,128a12,12,0,1,1,12-12A12,12,0,0,1,80,196Zm108,0a12,12,0,1,1,12-12A12,12,0,0,1,188,196Zm33.94-24a36,36,0,0,0-67.88,0H113.94a36,36,0,0,0-67.88,0H36V124H232v48Z",
);
/** Blesk: jízda a alternátor (lightning). */
export const IconBolt = ph(
  "M219.71,117.38a12,12,0,0,0-7.25-8.52L161.28,88.39l10.59-70.61a12,12,0,0,0-20.64-10l-112,120a12,12,0,0,0,4.31,19.33l51.18,20.47L84.13,238.22a12,12,0,0,0,20.64,10l112-120A12,12,0,0,0,219.71,117.38ZM113.6,203.55l6.27-41.77a12,12,0,0,0-7.41-12.92L68.74,131.37,142.4,52.45l-6.27,41.77a12,12,0,0,0,7.41,12.92l43.72,17.49Z",
);
/** Vločka: klimatizace (snowflake). */
export const IconSnow = ph(
  "M227.65,149.14a12,12,0,0,1-8.79,14.51l-20.67,5.08,5.4,20.16a12,12,0,0,1-23.18,6.22l-7.29-27.2L140,148.78V187l20.48,20.48a12,12,0,0,1-17,17L128,209l-15.51,15.52a12,12,0,0,1-17-17L116,187V148.78L82.88,167.91l-7.29,27.2a12,12,0,0,1-23.18-6.22l5.4-20.16-20.67-5.08a12,12,0,1,1,5.72-23.3l27.89,6.85L104,128,70.75,108.8l-27.89,6.85A11.8,11.8,0,0,1,40,116a12,12,0,0,1-2.85-23.65l20.67-5.08-5.4-20.16a12,12,0,0,1,23.18-6.22l7.29,27.2L116,107.21V69L95.52,48.48a12,12,0,0,1,17-17L128,47l15.51-15.52a12,12,0,1,1,17,17L140,69v38.24l33.12-19.12,7.29-27.2a12,12,0,0,1,23.18,6.22l-5.4,20.16,20.67,5.08A12,12,0,0,1,216,116a11.8,11.8,0,0,1-2.87-.35l-27.89-6.85L152,128l33.25,19.2,27.89-6.85A12,12,0,0,1,227.65,149.14Z",
);
/** Plamen: topení (flame). */
export const IconFlame = ph(
  "M176.69,48.72a225,225,0,0,0-42.52-35,12,12,0,0,0-12.34,0,225,225,0,0,0-42.52,35C51,78.47,36,111.42,36,144a92,92,0,0,0,184,0C220,111.42,205,78.47,176.69,48.72ZM100,184c0-13.33,5.53-26.26,16.45-38.45A93,93,0,0,1,128,134.72a93,93,0,0,1,11.55,10.83C150.47,157.74,156,170.67,156,184a28,28,0,0,1-56,0Zm79.84,3.94c.09-1.3.16-2.61.16-3.94,0-46.26-44-73.17-45.83-74.29a12,12,0,0,0-12.34,0C120,110.83,76,137.74,76,184c0,1.33.07,2.64.16,3.94A67.68,67.68,0,0,1,60,144c0-26.52,12.21-52.86,36.28-78.3A213.07,213.07,0,0,1,128,38.39C145.82,50.86,196,90.71,196,144A67.68,67.68,0,0,1,179.84,187.94Z",
);
/** Hrnec: vaření (cooking-pot). */
export const IconPot = ph(
  "M253.76,93A12,12,0,0,0,237,90.24l-9,6.44V80a12,12,0,0,0-12-12H40A12,12,0,0,0,28,80V96.68l-9-6.44A12,12,0,1,0,5,109.76l23,16.42V184a36,36,0,0,0,36,36H192a36,36,0,0,0,36-36V126.18l23-16.42A12,12,0,0,0,253.76,93ZM204,184a12,12,0,0,1-12,12H64a12,12,0,0,1-12-12V92H204ZM76,40V16a12,12,0,0,1,24,0V40a12,12,0,0,1-24,0Zm40,0V16a12,12,0,0,1,24,0V40a12,12,0,0,1-24,0Zm40,0V16a12,12,0,0,1,24,0V40a12,12,0,0,1-24,0Z",
);
/** Kapka: voda (drop). */
export const IconDrop = ph(
  "M134.88,6.17a12,12,0,0,0-13.76,0,259,259,0,0,0-42.18,39C50.85,77.43,36,111.62,36,144a92,92,0,0,0,184,0C220,66.64,138.36,8.6,134.88,6.17ZM128,212a68.07,68.07,0,0,1-68-68c0-33.31,20-63.37,36.7-82.71A249.35,249.35,0,0,1,128,31.11a249.35,249.35,0,0,1,31.3,30.18C176,80.63,196,110.69,196,144A68.07,68.07,0,0,1,128,212Zm49.62-52.4a52,52,0,0,1-34,34,12.2,12.2,0,0,1-3.6.55,12,12,0,0,1-3.6-23.45,28,28,0,0,0,18.32-18.32,12,12,0,0,1,22.9,7.2Z",
);
/** Žárovka: elektronika a světla (lightbulb). */
export const IconBulb = ph(
  "M180,232a12,12,0,0,1-12,12H88a12,12,0,0,1,0-24h80A12,12,0,0,1,180,232Zm40-128a91.51,91.51,0,0,1-35.17,72.35A12.26,12.26,0,0,0,180,186v2a20,20,0,0,1-20,20H96a20,20,0,0,1-20-20v-2a12,12,0,0,0-4.7-9.51A91.57,91.57,0,0,1,36,104.52C35.73,54.69,76,13.2,125.79,12A92,92,0,0,1,220,104Zm-24,0a68,68,0,0,0-69.65-68C89.56,36.88,59.8,67.55,60,104.38a67.71,67.71,0,0,0,26.1,53.19A35.87,35.87,0,0,1,100,184h56.1A36.13,36.13,0,0,1,170,157.49,67.68,67.68,0,0,0,196,104Zm-20.07-5.32a48.5,48.5,0,0,0-31.91-40,12,12,0,0,0-8,22.62,24.31,24.31,0,0,1,16.09,20,12,12,0,0,0,23.86-2.64Z",
);
/** Kalendář: dny (calendar-blank). */
export const IconCalendar = ph(
  "M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Z",
);

// Spotřebiče (výběr vybavení v kalkulačce soběstačnosti), Phosphor Bold 2.1.1.
/** Kávovar: hrnek s párou (coffee). */
export const IconCoffee = ph(
  "M212,76H32A12,12,0,0,0,20,88v48a100.24,100.24,0,0,0,26.73,68H32a12,12,0,0,0,0,24H208a12,12,0,0,0,0-24H193.27a100.75,100.75,0,0,0,20-32A44,44,0,0,0,256,128v-8A44.05,44.05,0,0,0,212,76Zm-16,60a76.27,76.27,0,0,1-42,68H86a76.27,76.27,0,0,1-42-68V100H196Zm36-8a20,20,0,0,1-12.57,18.55A97.17,97.17,0,0,0,220,136V101.68A20,20,0,0,1,232,120ZM68,48V24a12,12,0,0,1,24,0V48a12,12,0,0,1-24,0Zm40,0V24a12,12,0,0,1,24,0V48a12,12,0,0,1-24,0Zm40,0V24a12,12,0,0,1,24,0V48a12,12,0,0,1-24,0Z",
);
/** Notebook (laptop). */
export const IconLaptop = ph(
  "M232,156h-4V72a28,28,0,0,0-28-28H56A28,28,0,0,0,28,72v84H24a12,12,0,0,0-12,12v24a28,28,0,0,0,28,28H216a28,28,0,0,0,28-28V168A12,12,0,0,0,232,156ZM52,72a4,4,0,0,1,4-4H200a4,4,0,0,1,4,4v84H52ZM220,192a4,4,0,0,1-4,4H40a4,4,0,0,1-4-4V180H220ZM156,96a12,12,0,0,1-12,12H112a12,12,0,0,1,0-24h32A12,12,0,0,1,156,96Z",
);
/** Monitor nebo stolní počítač (desktop). */
export const IconDesktop = ph(
  "M208,36H48A28,28,0,0,0,20,64V172a28,28,0,0,0,28,28h68v12H96a12,12,0,0,0,0,24h64a12,12,0,0,0,0-24H140V200h68a28,28,0,0,0,28-28V64A28,28,0,0,0,208,36ZM48,60H208a4,4,0,0,1,4,4v72H44V64A4,4,0,0,1,48,60ZM208,176H48a4,4,0,0,1-4-4V160H212v12A4,4,0,0,1,208,176Z",
);
/** Televize (television-simple). */
export const IconTv = ph(
  "M216,60H157l27.52-27.52a12,12,0,0,0-17-17L128,55,88.49,15.51a12,12,0,0,0-17,17L99,60H40A20,20,0,0,0,20,80V200a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V80A20,20,0,0,0,216,60Zm-4,136H44V84H212Z",
);
/** Telefon (device-mobile). */
export const IconPhone = ph(
  "M176,12H80A28,28,0,0,0,52,40V216a28,28,0,0,0,28,28h96a28,28,0,0,0,28-28V40A28,28,0,0,0,176,12ZM76,76H180V180H76Zm4-40h96a4,4,0,0,1,4,4V52H76V40A4,4,0,0,1,80,36Zm96,184H80a4,4,0,0,1-4-4V204H180v12A4,4,0,0,1,176,220Z",
);
/** Router, mobilní internet a wifi (wifi-high). */
export const IconRouter = ph(
  "M144,204a16,16,0,1,1-16-16A16,16,0,0,1,144,204ZM239.61,83.91a176,176,0,0,0-223.22,0,12,12,0,1,0,15.23,18.55,152,152,0,0,1,192.76,0,12,12,0,1,0,15.23-18.55Zm-32.16,35.73a128,128,0,0,0-158.9,0,12,12,0,0,0,14.9,18.81,104,104,0,0,1,129.1,0,12,12,0,0,0,14.9-18.81ZM175.07,155.3a80.05,80.05,0,0,0-94.14,0,12,12,0,0,0,14.14,19.4,56,56,0,0,1,65.86,0,12,12,0,1,0,14.14-19.4Z",
);
/** Ventilátor (fan). */
export const IconFan = ph(
  "M236.85,134a64,64,0,0,0-87.43-42.11l14.22-56.77a12,12,0,0,0-5.17-13A64,64,0,0,0,86,127.52L29.72,143.59a12,12,0,0,0-8.69,11,64,64,0,0,0,127.56,10l42,40.7a12,12,0,0,0,13.86,2A64,64,0,0,0,236.85,134ZM116,128a12,12,0,1,1,12,12A12,12,0,0,1,116,128Zm8-92a40,40,0,0,1,14,2.53L124.6,92.17a36,36,0,0,0-25.85,14.88A40,40,0,0,1,124,36ZM105,192.1A40,40,0,0,1,45.5,164l53.18-15.19a36,36,0,0,0,25.8,15A39.84,39.84,0,0,1,105,192.1Zm104.7-21.56a39.92,39.92,0,0,1-9.21,10.89L160.73,143a35.9,35.9,0,0,0,.05-29.83,40,40,0,0,1,48.89,57.4Z",
);
/** Fén (hair-dryer). */
export const IconHairDryer = ph(
  "M200,88a32,32,0,1,0-32,32A32,32,0,0,0,200,88Zm-32,8a8,8,0,1,1,8-8A8,8,0,0,1,168,96Zm13.06,112.28,31.25-68.76A68,68,0,0,0,168,20a11.81,11.81,0,0,0-2,.16L28.71,43.05A19.94,19.94,0,0,0,12,62.78v50.44A19.94,19.94,0,0,0,28.71,133L124,148.83V200a20,20,0,0,0,16.69,19.7A44.06,44.06,0,0,0,184,256h16a12,12,0,0,0,0-24H184a20,20,0,0,1-18.41-12.19A20.09,20.09,0,0,0,181.06,208.28ZM36,66.17,168.93,44a44,44,0,0,1,0,88L36,109.83Zm130,89.67a11.81,11.81,0,0,0,2,.16,68.08,68.08,0,0,0,10.85-.88L160.27,196H148V152.83Z",
);
/** Elektrokolo: nabíjení kola (bicycle). */
export const IconEBike = ph(
  "M204,108a51.82,51.82,0,0,0-15.13,2.25L168.89,76H192a4,4,0,0,1,4,4,12,12,0,0,0,24,0,28,28,0,0,0-28-28H148a12,12,0,0,0-10.37,18l8.14,14H109.56L94.37,58A12,12,0,0,0,84,52H52a12,12,0,0,0,0,24H77.11L88.18,95,74,112.89a52.17,52.17,0,1,0,18.8,14.92l8.37-10.57L118,146.05A12,12,0,1,0,138.7,134L123.56,108h36.21l8.39,14.38A52,52,0,1,0,204,108ZM80,160a28,28,0,1,1-21.71-27.28l-15.7,19.83a12,12,0,0,0,18.82,14.9l15.7-19.83A27.84,27.84,0,0,1,80,160Zm124,28a28,28,0,0,1-23.11-43.79l12.74,21.84A12,12,0,0,0,214.37,154l-12.75-21.84c.79-.07,1.58-.11,2.38-.11a28,28,0,0,1,0,56Z",
);
/** Toaleta s ventilátorem nebo separační (toilet). */
export const IconToilet = ph(
  "M128,68a12,12,0,0,1-12,12H100a12,12,0,0,1,0-24h16A12,12,0,0,1,128,68Zm48.15,127.62,3.65,25.55A20,20,0,0,1,160,244H96a20,20,0,0,1-19.8-22.83l3.65-25.55A100.08,100.08,0,0,1,28,108,12,12,0,0,1,40,96H52V40A20,20,0,0,1,72,20H184a20,20,0,0,1,20,20V96h12a12,12,0,0,1,12,12A100.08,100.08,0,0,1,176.15,195.62ZM76,96H180V44H76Zm77.21,108.78a100.3,100.3,0,0,1-50.42,0L100.61,220h54.78ZM203.05,120H53a76,76,0,0,0,150.1,0Z",
);
/** Rádio a reproduktor (radio). */
export const IconRadio = ph(
  "M160,172a36,36,0,1,0-36-36A36,36,0,0,0,160,172Zm0-48a12,12,0,1,1-12,12A12,12,0,0,1,160,124Zm56-64H113.76l81.69-24.5a12,12,0,0,0-6.9-23l-160,48A12,12,0,0,0,20,72V192a20,20,0,0,0,20,20H216a20,20,0,0,0,20-20V80A20,20,0,0,0,216,60Zm-4,128H44V84H212ZM60,116a12,12,0,0,1,12-12H96a12,12,0,0,1,0,24H72A12,12,0,0,1,60,116Zm0,40a12,12,0,0,1,12-12H96a12,12,0,0,1,0,24H72A12,12,0,0,1,60,156Z",
);
/** Dron (drone). */
export const IconDrone = ph(
  "M42.06,109.94a48,48,0,1,1,67.88-67.88A12,12,0,0,1,93,59,24,24,0,1,0,59,93a12,12,0,1,1-17,17ZM163,59A24,24,0,1,1,197,93a12,12,0,1,0,17,17,48,48,0,1,0-67.88-67.88,12,12,0,0,0,17,17Zm33.94,87a12,12,0,0,0,0,17A24,24,0,1,1,163,197a12,12,0,0,0-17,17,48,48,0,1,0,67.88-67.88A12,12,0,0,0,197,146.06ZM93,197A24,24,0,1,1,59,163a12,12,0,0,0-17-17,48,48,0,1,0,67.88,67.88,12,12,0,1,0-17-17Zm71-88V147l24.49,24.48a12,12,0,0,1-17,17L147,164H109L84.49,188.49a12,12,0,0,1-17-17L92,147V109L67.51,84.49a12,12,0,0,1,17-17L109,92H147l24.48-24.49a12,12,0,0,1,17,17Zm-48,31h24V116H116Z",
);
/** Aku nářadí (toolbox). */
export const IconTools = ph(
  "M224,64H180V56a28,28,0,0,0-28-28H104A28,28,0,0,0,76,56v8H32A20,20,0,0,0,12,84V192a20,20,0,0,0,20,20H224a20,20,0,0,0,20-20V84A20,20,0,0,0,224,64ZM100,56a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4v8H100ZM220,88v32H196v-4a12,12,0,0,0-24,0v4H84v-4a12,12,0,0,0-24,0v4H36V88ZM36,188V144H60v4a12,12,0,0,0,24,0v-4h88v4a12,12,0,0,0,24,0v-4h24v44Z",
);
/** Kamera a alarm (security-camera). */
export const IconCamera = ph(
  "M244,132a12,12,0,0,0-12,12v12H197l-14.35-14.34,47.52-47.52a20,20,0,0,0,0-28.28l-56-56a20,20,0,0,0-28.32,0L6.42,150.47A22,22,0,0,0,22,188h33.7l26.14,26.14a20,20,0,0,0,28.29,0l55.51-55.51,15.52,15.51A19.86,19.86,0,0,0,195.31,180H232v12a12,12,0,0,0,24,0V144A12,12,0,0,0,244,132ZM160,29.67l15,15L55.71,164H26.81ZM96,194.34,77.65,176,192,61.66,210.34,80l-53.17,53.17h0Z",
);

// Spotřebiče a zdroje, druhá dávka (docs/design/VYBAVENI.md, oddíl 12), Phosphor Bold 2.1.1.
/** Nafta: kanystr (gas-can). */
export const IconDieselCan = ph(
  "M200,20H131.31a19.86,19.86,0,0,0-14.14,5.86L105.66,37.37,90.14,21.86a20,20,0,0,0-28.28,0l-24,24a20,20,0,0,0,0,28.28L53.37,89.66,41.86,101.17A19.86,19.86,0,0,0,36,115.31V216a20,20,0,0,0,20,20H200a20,20,0,0,0,20-20V40A20,20,0,0,0,200,20ZM57.66,60,76,41.66,88.69,54.34,70.34,72.69ZM196,212H60V117L78.83,98.14h0L133,44h63ZM136,68a12,12,0,0,1,12-12h20a12,12,0,0,1,0,24H148A12,12,0,0,1,136,68Zm39.5,65.37L147.21,156l28.29,22.63a12,12,0,0,1-15,18.74l-32.5-26-32.5,26a12,12,0,0,1-15-18.74L108.79,156,80.5,133.37a12,12,0,0,1,15-18.74l32.5,26,32.5-26a12,12,0,0,1,15,18.74Z",
);
/** Sprcha: teplá voda (shower). */
export const IconShower = ph(
  "M68,236a16,16,0,1,1-16-16A16,16,0,0,1,68,236Zm16-48a16,16,0,1,0,16,16A16,16,0,0,0,84,188Zm-64,0a16,16,0,1,0,16,16A16,16,0,0,0,20,188Zm32,0a16,16,0,1,0-16-16A16,16,0,0,0,52,188ZM256,40a12,12,0,0,1-12,12H221L195.19,77.79,173.74,203.33a20,20,0,0,1-33.86,10.8l-98-98A20,20,0,0,1,52.72,82.25l125.5-21.44,29.29-29.3A12,12,0,0,1,216,28h28A12,12,0,0,1,256,40ZM169.32,86.68l-105,17.94,87.07,87.07Z",
);
/** Motor: ohřev vody výměníkem z motoru (engine). */
export const IconEngine = ph(
  "M236,100H225L190.83,65.86A19.86,19.86,0,0,0,176.69,60H144V44h20a12,12,0,0,0,0-24H100a12,12,0,0,0,0,24h20V60H64A20,20,0,0,0,44,80v48H28V108a12,12,0,0,0-24,0v64a12,12,0,0,0,24,0V152H44v16.69a19.86,19.86,0,0,0,5.86,14.14l39.31,39.31A19.86,19.86,0,0,0,103.31,228h73.38a19.86,19.86,0,0,0,14.14-5.86L225,188h11a20,20,0,0,0,20-20V120A20,20,0,0,0,236,100Zm-4,64H220a12,12,0,0,0-8.49,3.51L175,204H105L68,167V84H175l36.48,36.49A12,12,0,0,0,220,124h12Z",
);
/** Volba „bez“: klidný přeškrtnutý kruh (prohibit). */
export const IconNone = ph(
  "M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm84,108a83.6,83.6,0,0,1-16.75,50.28L77.72,60.75A84,84,0,0,1,212,128ZM44,128A83.6,83.6,0,0,1,60.75,77.72L178.28,195.25A84,84,0,0,1,44,128Z",
);
/** Lampička na čtení (lamp). */
export const IconReadingLamp = ph(
  "M251,147.27l-48-112A12,12,0,0,0,192,28H64a12,12,0,0,0-11,7.27l-48,112A12,12,0,0,0,16,164H116v40H96a12,12,0,0,0,0,24h64a12,12,0,0,0,0-24H140V164h48v28a12,12,0,0,0,24,0V164h28a12,12,0,0,0,11-16.73ZM34.2,140,71.91,52H184.09l37.71,88Z",
);
/** Tablet (device-tablet). */
export const IconTablet = ph(
  "M192,20H64A28,28,0,0,0,36,48V208a28,28,0,0,0,28,28H192a28,28,0,0,0,28-28V48A28,28,0,0,0,192,20ZM60,84H196v88H60Zm4-40H192a4,4,0,0,1,4,4V60H60V48A4,4,0,0,1,64,44ZM192,212H64a4,4,0,0,1-4-4V196H196v12A4,4,0,0,1,192,212Z",
);
/** Alarm a GPS lokátor: štít (shield-check). */
export const IconShield = ph(
  "M208,36H48A20,20,0,0,0,28,56v56c0,54.29,26.32,87.22,48.4,105.29,23.71,19.39,47.44,26,48.44,26.29a12.1,12.1,0,0,0,6.32,0c1-.28,24.73-6.9,48.44-26.29,22.08-18.07,48.4-51,48.4-105.29V56A20,20,0,0,0,208,36Zm-4,76c0,35.71-13.09,64.69-38.91,86.15A126.28,126.28,0,0,1,128,219.38a126.14,126.14,0,0,1-37.09-21.23C65.09,176.69,52,147.71,52,112V60H204ZM79.51,144.49a12,12,0,1,1,17-17L112,143l47.51-47.52a12,12,0,0,1,17,17l-56,56a12,12,0,0,1-17,0Z",
);
/** Kompresor na pneumatiky: pneumatika (tire). */
export const IconCompressor = ph(
  "M152,128c0-22.09,7.16-40,16-40s16,17.91,16,40-7.16,40-16,40S152,150.09,152,128Zm92,96a12,12,0,0,1-12,12H92c-18.5,0-35.3-12.22-47.32-34.4C33.92,181.74,28,155.6,28,128s5.92-53.74,16.68-73.6C56.7,32.22,73.5,20,92,20h72c18.5,0,35.3,12.22,47.32,34.4C222.08,74.26,228,100.4,228,128s-5.92,53.74-16.68,73.6a95.07,95.07,0,0,1-6.51,10.4H232A12,12,0,0,1,244,224ZM164,44c-18.92,0-40,34.5-40,84s21.08,84,40,84,40-34.5,40-84S182.92,44,164,44ZM54.33,155.59,73,142.24a12,12,0,0,1,13.94,0l14.66,10.46A186.77,186.77,0,0,1,100,128c0-3.61.11-7.2.31-10.75L80,102.75,52.09,122.68C52,124.44,52,126.21,52,128A160.1,160.1,0,0,0,54.33,155.59ZM56.54,90,73,78.24a12,12,0,0,1,13.94,0l16.91,12.07a134.79,134.79,0,0,1,12.8-35.91A95.07,95.07,0,0,1,123.19,44H92C78.44,44,63.77,61.73,56.54,90ZM92,212h31.19a95.07,95.07,0,0,1-6.51-10.4,115.79,115.79,0,0,1-6-12.91L80,166.75,61.14,180.22C69,200.08,80.88,212,92,212Z",
);
/** Lidé, sestava rodina (users-three). */
export const IconFamily = ph(
  "M164.38,181.1a52,52,0,1,0-72.76,0,75.89,75.89,0,0,0-30,28.89,12,12,0,0,0,20.78,12,53,53,0,0,1,91.22,0,12,12,0,1,0,20.78-12A75.89,75.89,0,0,0,164.38,181.1ZM100,144a28,28,0,1,1,28,28A28,28,0,0,1,100,144Zm147.21,9.59a12,12,0,0,1-16.81-2.39c-8.33-11.09-19.85-19.59-29.33-21.64a12,12,0,0,1-1.82-22.91,20,20,0,1,0-24.78-28.3,12,12,0,1,1-21-11.6,44,44,0,1,1,73.28,48.35,92.18,92.18,0,0,1,22.85,21.69A12,12,0,0,1,247.21,153.59Zm-192.28-24c-9.48,2.05-21,10.55-29.33,21.65A12,12,0,0,1,6.41,136.79,92.37,92.37,0,0,1,29.26,115.1a44,44,0,1,1,73.28-48.35,12,12,0,1,1-21,11.6,20,20,0,1,0-24.78,28.3,12,12,0,0,1-1.82,22.91Z",
);

// ---------- Vlastní ikony oboru (mřížka 24, tah 2,25) ----------

/** Baterie: tělo s pólem nahoře a dvěma dílky. */
export const IconBattery = (p: IconProps) =>
  base(p, [
    <rect key="b" x="5" y="5" width="14" height="16.5" rx="2" />,
    <path key="p" d="M9.5 2.5h5" />,
    <path key="d" d="M8.5 11h7M8.5 15.5h7" />,
  ]);
/** Booster (nabíječ DC-DC): skříňka se šipkou z jedné baterie do druhé. */
export const IconBooster = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="5" width="19" height="14" rx="2" />,
    <path key="a" d="M6.5 12h10M13.5 9l3 3-3 3" />,
  ]);
/** Regulátor MPPT: skříňka se svorkami a křivkou výkonu panelu s vyznačeným vrcholem. */
export const IconMppt = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="6" width="19" height="15" rx="2" />,
    <path key="s" d="M8 6V3M16 6V3" />,
    <path key="k" d="M6 17.5c2-5.5 3.8-7 6-7s4 1.5 6 7" />,
    <circle key="v" cx="12" cy="10.5" r="0.9" fill="currentColor" />,
  ]);
/** Pojistka: značka podle IEC 60617 (obdélník, kterým prochází rovný vodič), stejně jako pojistka na kabelu
 *  ve schématu. Klikatý tavný drátek se v 16 px slil do skvrny (designér 29. 11. 2026). */
export const IconFuse = (p: IconProps) =>
  base(p, [
    <rect key="t" x="5" y="7.5" width="14" height="9" rx="2" />,
    <path key="v" d="M1.5 12h21" />,
  ]);
/** Měnič: skříňka se sinusovkou. */
export const IconInverter = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="5" width="19" height="14" rx="2" />,
    <path key="s" d="M6 12c1.5-4 3-4 4.5 0s3 4 4.5 0 3-4 3.5-1" />,
  ]);
/** Lednice (skupina chlazení). */
export const IconFridge = (p: IconProps) =>
  base(p, [<rect key="r" x="5.5" y="2.5" width="13" height="19" rx="2" />, <path key="d" d="M5.5 9.5h13M9 5.5v1.5M9 12.5v3" />]);
/** Kabel: řez vodičem s vývodem. */
export const IconCable = (p: IconProps) =>
  base(p, [
    <circle key="o" cx="8.5" cy="12" r="6" />,
    <circle key="j" cx="8.5" cy="12" r="2.2" fill="currentColor" />,
    <path key="v" d="M14.5 12h7" />,
  ]);

// ---------- Vlastní ikony spotřebičů (mřížka 24, tah 2,25) ----------

/** Tři vlnky stoupajícího tepla nad topidlem. */
const HEAT_WAVES = "M7 7.5c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5M12 7.5c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5M17 7.5c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5";
const solid = { fill: "currentColor", stroke: "none" } as const;

/** Bojler: válcová nádrž s teploměrem a dvěma trubkami. */
export const IconWaterHeater = (p: IconProps) =>
  base(p, [
    <rect key="n" x="6" y="2.5" width="12" height="16" rx="3.5" />,
    <path key="t" d="M9.5 18.5v3M14.5 18.5v3" />,
    <path key="m" d="M12 7v4" />,
    <circle key="b" cx="12" cy="13.5" r="1.75" fill="currentColor" />,
  ]);
/** Naftové topení: topidlo s vlnkami tepla a kapkou nafty. */
export const IconHeaterDiesel = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="10.5" width="19" height="11" rx="2" />,
    <path key="w" d={HEAT_WAVES} />,
    <path key="k" {...solid} d="M12 12.6c-1.55 1.95-2.35 3.2-2.35 4.4a2.35 2.35 0 0 0 4.7 0c0-1.2-.8-2.45-2.35-4.4Z" />,
  ]);
/** Plynové topení: topidlo s vlnkami tepla a plamenem. */
export const IconHeaterGas = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="10.5" width="19" height="11" rx="2" />,
    <path key="w" d={HEAT_WAVES} />,
    <path key="f" {...solid} d="M12.3 12.2c1.8 1.4 2.9 2.8 2.9 4.3a3.2 3.2 0 0 1-6.4 0c0-1 .4-1.9 1.1-2.6.2.8.7 1.3 1.3 1.5-.1-1.3.2-2.3 1.1-3.2Z" />,
  ]);
/** Plynový vařič: plamen nad tělem vařiče s ovladači. */
export const IconGasStove = (p: IconProps) =>
  base(p, [
    <path key="f" d="M12 2.5c2.4 2 3.75 4 3.75 6a3.75 3.75 0 0 1-7.5 0c0-1.4.6-2.6 1.5-3.6.3 1 .9 1.7 1.6 2-.1-1.6.1-3.1.65-4.4Z" />,
    <rect key="r" x="2.5" y="15.5" width="19" height="6" rx="2" />,
    <circle key="o1" {...solid} cx="7" cy="18.5" r="1.15" />,
    <circle key="o2" {...solid} cx="17" cy="18.5" r="1.15" />,
  ]);
/** Naftový vařič: hrnec na desce, v těle kapka nafty. */
export const IconDieselStove = (p: IconProps) =>
  base(p, [
    <path key="h" d="M5.5 4.5h13v5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2ZM2.5 6.5h3M18.5 6.5h3" />,
    <rect key="r" x="2.5" y="13.5" width="19" height="8" rx="2" />,
    <path key="k" {...solid} d="M12 15.1c-1.1 1.4-1.7 2.3-1.7 3.2a1.7 1.7 0 0 0 3.4 0c0-.9-.6-1.8-1.7-3.2Z" />,
  ]);
/** Indukční deska: deska shora s varnou zónou (cívkou). */
export const IconInduction = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="2.5" width="19" height="19" rx="3" />,
    <circle key="z" cx="12" cy="12" r="6" />,
    <circle key="c" cx="12" cy="12" r="2.4" />,
  ]);
/** Vodní čerpadlo: odstředivé čerpadlo s výtlakem a kapkou. */
export const IconPump = (p: IconProps) =>
  base(p, [
    <circle key="c" cx="10" cy="13.5" r="7" />,
    <path key="v" d="M10 6.5h11.5M21.5 4v5" />,
    <path key="k" {...solid} d="M10 10c-1.7 2.1-2.6 3.5-2.6 4.8a2.6 2.6 0 0 0 5.2 0c0-1.3-.9-2.7-2.6-4.8Z" />,
  ]);
/** Mikrovlnná trouba: dvířka s okénkem a ovládání vpravo. */
export const IconMicrowave = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="4.5" width="19" height="15" rx="2" />,
    <rect key="o" x="5.5" y="7.5" width="9" height="9" rx="1" />,
    <circle key="t1" {...solid} cx="18" cy="10" r="1.2" />,
    <circle key="t2" {...solid} cx="18" cy="14" r="1.2" />,
  ]);
/** Rychlovarná konvice: konvice s uchem na podstavci. */
export const IconKettle = (p: IconProps) =>
  base(p, [
    <path key="t" d="M7 6.5h8l1.75 12H5.25Z" />,
    <path key="u" d="M15.25 8.5H18a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-1.5" />,
    <path key="h" d="M7 6.5 4 4.5M9.75 3.5h2.5M4.5 21.5h13" />,
  ]);
/** Odvlhčovač: skříň s mřížkou a kapkou. */
export const IconDehumidifier = (p: IconProps) =>
  base(p, [
    <rect key="r" x="5" y="2.5" width="14" height="19" rx="2.5" />,
    <path key="m" d="M8.5 6.5h7" />,
    <path key="k" {...solid} d="M12 10.5c-1.8 2.2-2.7 3.7-2.7 5a2.7 2.7 0 0 0 5.4 0c0-1.3-.9-2.8-2.7-5Z" />,
  ]);
/** Dýchací přístroj (CPAP): přístroj, hadice a maska. */
export const IconCpap = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="13" width="11" height="8.5" rx="2" />,
    <path key="d" d="M6 17.25h4" />,
    <path key="h" d="M8 13c0-3.3 2-5 6-5" />,
    <path key="m" d="M17.5 2.5c1.9 0 3.5 3.3 3.5 5.6 0 1.6-1.6 2.4-3.5 2.4S14 9.7 14 8.1c0-2.3 1.6-5.6 3.5-5.6Z" />,
  ]);
/** Satelitní anténa (parabola) s ozařovačem a signálem. */
export const IconSatelliteDish = (p: IconProps) =>
  base(p, [
    <path key="p" d="M4 9.5 14.5 20a7.5 7.5 0 0 1-10.5-10.5Z" />,
    <path key="r" d="M9.25 14.75 15 9" />,
    <circle key="o" cx="15.75" cy="8.25" r="1.1" fill="currentColor" />,
    <path key="s" d="M16 3.5a4.5 4.5 0 0 1 4.5 4.5" />,
  ]);
/** Internet přes satelit: plochá anténa na stojanu s vlnami. */
export const IconSatellite = (p: IconProps) =>
  base(p, [
    <rect key="a" x="3.5" y="7.25" width="11" height="5.5" rx="1.25" transform="rotate(35 9 10)" />,
    <path key="s" d="M9 13.4v8.1M5.5 21.5h7" />,
    <path key="v" d="M15 5.75A3.25 3.25 0 0 1 18.25 9M15 2.5A6.5 6.5 0 0 1 21.5 9" />,
  ]);
/** Elektrická deka: látka se zvlněným lemem a topným vodičem. */
export const IconBlanket = (p: IconProps) =>
  base(p, [
    <path
      key="d"
      d="M4.5 4.5h15a2 2 0 0 1 2 2v12c-1.6 1.3-3.15 1.3-4.75 0s-3.15-1.3-4.75 0-3.15 1.3-4.75 0-3.15-1.3-4.75 0v-12a2 2 0 0 1 2-2Z"
    />,
    <path key="v" d="M6.5 8h10a1.6 1.6 0 0 1 0 3.2h-9a1.6 1.6 0 0 0 0 3.2h10" />,
  ]);
/** Klimatizace: nástěnná jednotka s proudem vzduchu. */
export const IconAirCon = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="3.5" width="19" height="9" rx="2" />,
    <path key="l" d="M6.5 9h11" />,
    <path key="v" d="M8 16l-1.25 4.5M12 16v5M16 16l1.25 4.5" />,
  ]);

// Druhá dávka (docs/design/VYBAVENI.md, oddíl 12).
/** Plynová lahev: válec s kulatými rameny, švem a ventilem. */
export const IconGasBottle = (p: IconProps) =>
  base(p, [
    <path key="l" d="M5.5 21.5v-9a5.5 5.5 0 0 1 5.5-5.5h2a5.5 5.5 0 0 1 5.5 5.5v9Z" />,
    <path key="s" d="M5.5 15h13" />,
    <path key="v" d="M12 7V3.5M9.5 3.5h5" />,
  ]);
/** Chladicí box: širší víko s rukojetí, tělo s ovládáním. */
export const IconCoolBox = (p: IconProps) =>
  base(p, [
    <rect key="v" x="2.5" y="6" width="19" height="4.5" rx="1.5" />,
    <path key="t" d="M4 10.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.5" />,
    <path key="r" d="M9 6V4h6v2" />,
    <path key="o" d="M9.5 15.75h5" />,
  ]);
/** LED bodovka: světlo zapuštěné ve stropě s paprsky dolů. */
export const IconSpotlight = (p: IconProps) =>
  base(p, [
    <path key="s" d="M2.5 4.5h19M8 4.5v1a4 4 0 0 0 8 0v-1" />,
    <path key="p" d="M12 13v5.5M8 12.5l-2.75 4.5M16 12.5l2.75 4.5" />,
  ]);
/** LED pásek: pásek se třemi diodami, které svítí. */
export const IconLedStrip = (p: IconProps) =>
  base(p, [
    <path key="p" d="M6.5 6v2.5M12 6v2.5M17.5 6v2.5" />,
    <rect key="r" x="2.5" y="12" width="19" height="6.5" rx="1.5" />,
    <rect key="d1" {...solid} x="5" y="13.75" width="3" height="3" rx=".5" />,
    <rect key="d2" {...solid} x="10.5" y="13.75" width="3" height="3" rx=".5" />,
    <rect key="d3" {...solid} x="16" y="13.75" width="3" height="3" rx=".5" />,
  ]);
/** Zásuvka USB-C: rámeček s oválným konektorem. */
export const IconUsbSocket = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="2.5" width="19" height="19" rx="4" />,
    <rect key="c" x="6.5" y="9.5" width="11" height="5" rx="2.5" />,
  ]);
/** Zásuvka 12 V (zapalovač): kruhová objímka se středovým kolíkem. */
export const IconSocket12 = (p: IconProps) =>
  base(p, [
    <circle key="o" cx="12" cy="12" r="9.25" />,
    <circle key="i" cx="12" cy="12" r="4.75" />,
    <circle key="k" {...solid} cx="12" cy="12" r="1.5" />,
  ]);
/** Zásuvka 230 V: rámeček, kruhové lůžko a dvě dutinky. */
export const IconSocket230 = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="2.5" width="19" height="19" rx="4" />,
    <circle key="l" cx="12" cy="12" r="6.5" />,
    <circle key="d1" {...solid} cx="9.25" cy="12" r="1.25" />,
    <circle key="d2" {...solid} cx="14.75" cy="12" r="1.25" />,
  ]);
/** Vlastní spotřebič: zásuvka s plusem. */
export const IconCustom = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="8" width="13.5" height="13.5" rx="3" />,
    <circle key="d1" {...solid} cx="7" cy="14.75" r="1.2" />,
    <circle key="d2" {...solid} cx="11.5" cy="14.75" r="1.2" />,
    <path key="p" d="M18.75 2.5V8M16 5.25h5.5" />,
  ]);
/** Přímotop: topidlo s vlnkami tepla a bleskem. */
export const IconHeaterElectric = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="10.5" width="19" height="11" rx="2" />,
    <path key="w" d={HEAT_WAVES} />,
    <path key="b" {...solid} d="M13 12.6 9.6 16.6h2.5l-.8 3.2 3.4-4.1h-2.5Z" />,
  ]);
/** Vyhřívání nádrže a potrubí: nádrž s hladinou a teplo zespodu. */
export const IconTankHeater = (p: IconProps) =>
  base(p, [
    <rect key="n" x="2.5" y="2.5" width="19" height="10.5" rx="2" />,
    <path key="h" d="M6 7.75c1-.8 2-.8 3 0s2 .8 3 0 2-.8 3 0 2 .8 3 0" />,
    <path
      key="w"
      d="M7 21.5c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5M12 21.5c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5M17 21.5c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5"
    />,
  ]);
/** Hlásič CO a plynu: hlásič na stropě, k němu stoupají výpary. */
export const IconAlarmSensor = (p: IconProps) =>
  base(p, [
    <path key="h" d="M2.5 5h19M5 5v2.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5" />,
    <path
      key="v"
      d="M8 20c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5M12 20c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5M16 20c-1-.85-1-1.65 0-2.5s1-1.65 0-2.5"
    />,
  ]);
/** Horkovzdušná fritéza: tělo s ovladačem a šuplíkem s rukojetí. */
export const IconAirFryer = (p: IconProps) =>
  base(p, [
    <rect key="r" x="4" y="2.5" width="16" height="19" rx="4" />,
    <path key="s" d="M4 11h16M9 15.5h6" />,
    <circle key="o" cx="12" cy="6.75" r="1.6" />,
  ]);

// ---------- Vlastní ikony Stavby: hmotnost, voda, izolace (docs/design/STAVBA.md, oddíl 5.4) ----------

/** Nápravová váha (ikona Hmotnosti): dodávka stojí na vážní plošině. */
export const IconScale = (p: IconProps) =>
  base(p, [
    <path key="v" d="M2.5 21.5 4 18h16l1.5 3.5Z" />,
    <path key="d" d="M5.75 14.5H4V7a2 2 0 0 1 2-2h8.5L20 10v4.5h-1.75M10.25 14.5H14" />,
    <circle key="k1" cx="8" cy="14.5" r="2.25" />,
    <circle key="k2" cx="16.25" cy="14.5" r="2.25" />,
  ]);
/** Stěna po vrstvách (ikona Izolace): plech, izolace (klikatá čára) a obklad. */
export const IconWallLayers = (p: IconProps) =>
  base(p, [
    <path key="p" d="M3.5 2.5v19" />,
    <path key="i" d="M7.5 2.5l5 2.375-5 2.375 5 2.375-5 2.375 5 2.375-5 2.375 5 2.375-5 2.375" />,
    <rect key="o" x="16" y="2.5" width="5.5" height="19" rx="1" />,
  ]);
/** Postel: čelo, matrace s polštářem a nohy. */
export const IconBed = (p: IconProps) =>
  base(p, [
    <path key="r" d="M2.5 5v15M21.5 12.5V20M2.5 12.5h19M2.5 16.5h19" />,
    <rect key="p" x="5.5" y="8.25" width="5.5" height="4.25" rx="1.5" />,
  ]);
/** Kuchyňská linka: pracovní deska s baterií a skříňka se dvěma dvířky. */
export const IconKitchenUnit = (p: IconProps) =>
  base(p, [
    <path key="d" d="M2.5 10.5h19M4 10.5v11h16v-11M12 10.5v11" />,
    <path key="b" d="M15.5 10.5V6a2.25 2.25 0 0 1 4.5 0v1" />,
    <circle key="u1" {...solid} cx="9" cy="14" r="1" />,
    <circle key="u2" {...solid} cx="15" cy="14" r="1" />,
  ]);
/** Skříň: dvoudveřová skříň s úchytkami a nožkami. */
export const IconWardrobe = (p: IconProps) =>
  base(p, [
    <rect key="r" x="4.5" y="2.5" width="15" height="16.5" rx="1.5" />,
    <path key="d" d="M12 2.5V19M9.5 9.5V12M14.5 9.5V12M7 19v2.5M17 19v2.5" />,
  ]);
/** Okno: zaoblený rám s příčkami. */
export const IconWindow = (p: IconProps) =>
  base(p, [<rect key="r" x="2.5" y="5" width="19" height="14" rx="3" />, <path key="p" d="M12 5v14M2.5 12h19" />]);
/** Střešní okno: rám na střeše a odklopené okno s příčkami. */
export const IconRoofWindow = (p: IconProps) =>
  base(p, [
    <path key="s" d="M2.5 20h19M5.5 20v-2.5h13V20" />,
    <path key="o" d="M18.5 17.5 13 6.5H4l1.5 11M8.5 6.5l1.75 11M4.75 12h11" />,
  ]);
/** Nosič kol: kolo na liště nosiče se stojinou. */
export const IconBikeRack = (p: IconProps) =>
  base(p, [
    <path key="n" d="M2.5 21h19M2.5 21V9.5" />,
    <circle key="k1" cx="9" cy="15.75" r="3.5" />,
    <circle key="k2" cx="18" cy="15.75" r="3.5" />,
    <path key="r" d="M9 15.75 11.5 10H16l2 5.75M11.5 10l1.75 5.75H9M13.25 15.75 16 10M11.5 10V8M10.25 8h2.5M16 10l-.5-2h1.75" />,
  ]);
/** Zavazadlo: kufr s rukojetí a dvěma popruhy. */
export const IconLuggage = (p: IconProps) =>
  base(p, [
    <rect key="r" x="2.5" y="7" width="19" height="13.5" rx="2" />,
    <path key="u" d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2" />,
    <path key="p" d="M7 7v13.5M17 7v13.5" />,
  ]);
/** Kanystr na vodu: kanystr s rukojetí, víčkem a kapkou. */
export const IconWaterCanister = (p: IconProps) =>
  base(p, [
    <rect key="t" x="4.5" y="6.5" width="15" height="15" rx="2.5" />,
    <path key="u" d="M7 6.5V4.25A1.75 1.75 0 0 1 8.75 2.5h2a1.75 1.75 0 0 1 1.75 1.75V6.5M15.5 6.5v-3h3v3" />,
    <path key="k" {...solid} d="M12 11c-1.8 2.2-2.7 3.7-2.7 5a2.7 2.7 0 0 0 5.4 0c0-1.3-.9-2.8-2.7-5Z" />,
  ]);
/** Šedá voda: nádrž s hladinou a výpustí, ze které kape. */
export const IconGreyWater = (p: IconProps) =>
  base(p, [
    <rect key="n" x="2.5" y="2.5" width="19" height="11.5" rx="2.5" />,
    <path key="h" d="M6 8.5c1-.8 2-.8 3 0s2 .8 3 0 2-.8 3 0 2 .8 3 0" />,
    <path key="v" d="M12 14v1.5" />,
    <path key="k" {...solid} d="M12 17.25c-.95 1.2-1.5 2-1.5 2.75a1.5 1.5 0 0 0 3 0c0-.75-.55-1.55-1.5-2.75Z" />,
  ]);
/** Teploměr: trubička s baňkou a stupnicí. */
export const IconThermometer = (p: IconProps) =>
  base(p, [
    <path key="t" d="M8 13.5V5.5a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0Z" />,
    <circle key="b" {...solid} cx="10" cy="17" r="1.6" />,
    <path key="s" d="M15.5 5.5h3M15.5 9h3M15.5 12.5h3" />,
  ]);
/** Vlhkost: kapka se znakem procent. */
export const IconHumidity = (p: IconProps) =>
  base(p, [
    <path key="k" d="M12 2.5c-3.6 4.3-6.25 8-6.25 11.75a6.25 6.25 0 0 0 12.5 0C18.25 10.5 15.6 6.8 12 2.5Z" />,
    <path key="l" d="M14.25 11.5 9.75 17.5" />,
    <circle key="t1" {...solid} cx="10" cy="12.25" r="1.1" />,
    <circle key="t2" {...solid} cx="14" cy="16.75" r="1.1" />,
  ]);
/** Rosný bod: teploměr a kapka, která se srazí. */
export const IconDewPoint = (p: IconProps) =>
  base(p, [
    <path key="t" d="M4.5 12.5V5a2 2 0 0 1 4 0v7.5a4 4 0 1 1-4 0Z" />,
    <circle key="b" {...solid} cx="6.5" cy="16" r="1.5" />,
    <path key="k" d="M17.75 9c-2.35 2.85-3.5 4.75-3.5 6.75a3.5 3.5 0 0 0 7 0c0-2-1.15-3.9-3.5-6.75Z" />,
  ]);
/** Markýza: stěna vozu, stříška s lemem a podpěra. */
export const IconAwning = (p: IconProps) =>
  base(p, [
    <path key="s" d="M2.5 2.5v19M19.5 12.5v9" />,
    <path key="m" d="M2.5 5H18l3.5 5h-19" />,
    <path
      key="l"
      d="M2.5 10a2.375 2.375 0 0 0 4.75 0 2.375 2.375 0 0 0 4.75 0 2.375 2.375 0 0 0 4.75 0 2.375 2.375 0 0 0 4.75 0"
    />,
  ]);
/** Tažné zařízení: držák, rameno a koule. */
export const IconTowBar = (p: IconProps) =>
  base(p, [
    <rect key="d" x="2.5" y="12" width="3.5" height="8.5" rx="1" />,
    <path key="r" d="M6 16.5h7a3 3 0 0 0 3-3V10" />,
    <circle key="k" cx="16" cy="6.5" r="3.5" />,
  ]);
/** Střešní box: box na patkách na střeše dodávky. */
export const IconRoofBox = (p: IconProps) =>
  base(p, [
    <rect key="b" x="4" y="3.5" width="11" height="4" rx="2" />,
    <path key="p" d="M7 7.5V11M12.5 7.5V11" />,
    <path key="d" d="M5.75 19H3.5v-6a2 2 0 0 1 2-2h9l5.5 4.5V19h-1.75M10.25 19H14" />,
    <circle key="k1" cx="8" cy="19" r="2.25" />,
    <circle key="k2" cx="16.25" cy="19" r="2.25" />,
  ]);
/** Nádobí: talíř a vidlička. */
export const IconDishes = (p: IconProps) =>
  base(p, [
    <circle key="t" cx="8.25" cy="12" r="5.75" />,
    <circle key="s" cx="8.25" cy="12" r="2.25" />,
    <path key="v" d="M17.25 2.5V7a2 2 0 0 0 4 0V2.5M19.25 2.5v19" />,
  ]);
/** Izolace v roli: srolovaný pás (válec s čelem). */
export const IconInsulationRoll = (p: IconProps) =>
  base(p, [
    <circle key="c" cx="8" cy="12" r="5.5" />,
    <circle key="j" cx="8" cy="12" r="1.75" />,
    <path key="t" d="M8 6.5h11a2.5 5.5 0 0 1 0 11H8" />,
  ]);
/** Stavba (ikona cesty Stavba): kladivo. */
export const IconBuild = (p: IconProps) =>
  base(p, [
    <path key="n" d="M4.5 19.5 13 11" />,
    <rect key="h" x="9" y="7.25" width="11" height="4.5" rx="1.25" transform="rotate(45 14.5 9.5)" />,
  ]);

/** Přehled sady pro /styleguide: název, komponenta a původ. */
export const ICON_SET: { name: string; Icon: (p: IconProps) => ReactElement; source: "phosphor" | "vlastni" }[] = [
  { name: "IconOk", Icon: IconOk, source: "phosphor" },
  { name: "IconWarn", Icon: IconWarn, source: "phosphor" },
  { name: "IconBlock", Icon: IconBlock, source: "phosphor" },
  { name: "IconInfo", Icon: IconInfo, source: "phosphor" },
  { name: "IconShare", Icon: IconShare, source: "phosphor" },
  { name: "IconLink", Icon: IconLink, source: "phosphor" },
  { name: "IconSun", Icon: IconSun, source: "phosphor" },
  { name: "IconMoon", Icon: IconMoon, source: "phosphor" },
  { name: "IconMinus", Icon: IconMinus, source: "phosphor" },
  { name: "IconPlus", Icon: IconPlus, source: "phosphor" },
  { name: "IconArrowRight", Icon: IconArrowRight, source: "phosphor" },
  { name: "IconSearch", Icon: IconSearch, source: "phosphor" },
  { name: "IconSolarPanel", Icon: IconSolarPanel, source: "phosphor" },
  { name: "IconPlug", Icon: IconPlug, source: "phosphor" },
  { name: "IconVan", Icon: IconVan, source: "phosphor" },
  { name: "IconBolt", Icon: IconBolt, source: "phosphor" },
  { name: "IconSnow", Icon: IconSnow, source: "phosphor" },
  { name: "IconFlame", Icon: IconFlame, source: "phosphor" },
  { name: "IconPot", Icon: IconPot, source: "phosphor" },
  { name: "IconDrop", Icon: IconDrop, source: "phosphor" },
  { name: "IconBulb", Icon: IconBulb, source: "phosphor" },
  { name: "IconCalendar", Icon: IconCalendar, source: "phosphor" },
  { name: "IconBattery", Icon: IconBattery, source: "vlastni" },
  { name: "IconBooster", Icon: IconBooster, source: "vlastni" },
  { name: "IconMppt", Icon: IconMppt, source: "vlastni" },
  { name: "IconFuse", Icon: IconFuse, source: "vlastni" },
  { name: "IconInverter", Icon: IconInverter, source: "vlastni" },
  { name: "IconFridge", Icon: IconFridge, source: "vlastni" },
  { name: "IconCable", Icon: IconCable, source: "vlastni" },
  // Spotřebiče
  { name: "IconCoffee", Icon: IconCoffee, source: "phosphor" },
  { name: "IconLaptop", Icon: IconLaptop, source: "phosphor" },
  { name: "IconDesktop", Icon: IconDesktop, source: "phosphor" },
  { name: "IconTv", Icon: IconTv, source: "phosphor" },
  { name: "IconPhone", Icon: IconPhone, source: "phosphor" },
  { name: "IconRouter", Icon: IconRouter, source: "phosphor" },
  { name: "IconFan", Icon: IconFan, source: "phosphor" },
  { name: "IconHairDryer", Icon: IconHairDryer, source: "phosphor" },
  { name: "IconEBike", Icon: IconEBike, source: "phosphor" },
  { name: "IconToilet", Icon: IconToilet, source: "phosphor" },
  { name: "IconRadio", Icon: IconRadio, source: "phosphor" },
  { name: "IconDrone", Icon: IconDrone, source: "phosphor" },
  { name: "IconTools", Icon: IconTools, source: "phosphor" },
  { name: "IconCamera", Icon: IconCamera, source: "phosphor" },
  { name: "IconWaterHeater", Icon: IconWaterHeater, source: "vlastni" },
  { name: "IconHeaterDiesel", Icon: IconHeaterDiesel, source: "vlastni" },
  { name: "IconHeaterGas", Icon: IconHeaterGas, source: "vlastni" },
  { name: "IconGasStove", Icon: IconGasStove, source: "vlastni" },
  { name: "IconDieselStove", Icon: IconDieselStove, source: "vlastni" },
  { name: "IconInduction", Icon: IconInduction, source: "vlastni" },
  { name: "IconPump", Icon: IconPump, source: "vlastni" },
  { name: "IconMicrowave", Icon: IconMicrowave, source: "vlastni" },
  { name: "IconKettle", Icon: IconKettle, source: "vlastni" },
  { name: "IconDehumidifier", Icon: IconDehumidifier, source: "vlastni" },
  { name: "IconCpap", Icon: IconCpap, source: "vlastni" },
  { name: "IconSatelliteDish", Icon: IconSatelliteDish, source: "vlastni" },
  { name: "IconSatellite", Icon: IconSatellite, source: "vlastni" },
  { name: "IconBlanket", Icon: IconBlanket, source: "vlastni" },
  { name: "IconAirCon", Icon: IconAirCon, source: "vlastni" },
  // Druhá dávka: zdroje, zásuvky, světla, sestavy
  { name: "IconDieselCan", Icon: IconDieselCan, source: "phosphor" },
  { name: "IconShower", Icon: IconShower, source: "phosphor" },
  { name: "IconEngine", Icon: IconEngine, source: "phosphor" },
  { name: "IconNone", Icon: IconNone, source: "phosphor" },
  { name: "IconReadingLamp", Icon: IconReadingLamp, source: "phosphor" },
  { name: "IconTablet", Icon: IconTablet, source: "phosphor" },
  { name: "IconShield", Icon: IconShield, source: "phosphor" },
  { name: "IconCompressor", Icon: IconCompressor, source: "phosphor" },
  { name: "IconFamily", Icon: IconFamily, source: "phosphor" },
  { name: "IconGasBottle", Icon: IconGasBottle, source: "vlastni" },
  { name: "IconCoolBox", Icon: IconCoolBox, source: "vlastni" },
  { name: "IconSpotlight", Icon: IconSpotlight, source: "vlastni" },
  { name: "IconLedStrip", Icon: IconLedStrip, source: "vlastni" },
  { name: "IconUsbSocket", Icon: IconUsbSocket, source: "vlastni" },
  { name: "IconSocket12", Icon: IconSocket12, source: "vlastni" },
  { name: "IconSocket230", Icon: IconSocket230, source: "vlastni" },
  { name: "IconCustom", Icon: IconCustom, source: "vlastni" },
  { name: "IconHeaterElectric", Icon: IconHeaterElectric, source: "vlastni" },
  { name: "IconTankHeater", Icon: IconTankHeater, source: "vlastni" },
  { name: "IconAlarmSensor", Icon: IconAlarmSensor, source: "vlastni" },
  { name: "IconAirFryer", Icon: IconAirFryer, source: "vlastni" },
  // Stavba: hmotnost, voda, izolace
  { name: "IconScale", Icon: IconScale, source: "vlastni" },
  { name: "IconWallLayers", Icon: IconWallLayers, source: "vlastni" },
  { name: "IconBed", Icon: IconBed, source: "vlastni" },
  { name: "IconKitchenUnit", Icon: IconKitchenUnit, source: "vlastni" },
  { name: "IconWardrobe", Icon: IconWardrobe, source: "vlastni" },
  { name: "IconWindow", Icon: IconWindow, source: "vlastni" },
  { name: "IconRoofWindow", Icon: IconRoofWindow, source: "vlastni" },
  { name: "IconBikeRack", Icon: IconBikeRack, source: "vlastni" },
  { name: "IconLuggage", Icon: IconLuggage, source: "vlastni" },
  { name: "IconWaterCanister", Icon: IconWaterCanister, source: "vlastni" },
  { name: "IconGreyWater", Icon: IconGreyWater, source: "vlastni" },
  { name: "IconThermometer", Icon: IconThermometer, source: "vlastni" },
  { name: "IconHumidity", Icon: IconHumidity, source: "vlastni" },
  { name: "IconDewPoint", Icon: IconDewPoint, source: "vlastni" },
  { name: "IconAwning", Icon: IconAwning, source: "vlastni" },
  { name: "IconTowBar", Icon: IconTowBar, source: "vlastni" },
  { name: "IconRoofBox", Icon: IconRoofBox, source: "vlastni" },
  { name: "IconDishes", Icon: IconDishes, source: "vlastni" },
  { name: "IconInsulationRoll", Icon: IconInsulationRoll, source: "vlastni" },
  { name: "IconBuild", Icon: IconBuild, source: "vlastni" },
];
