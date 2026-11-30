# Nálezy testera, vlna 2 (30. 11. 2026)

Testy: `packages/engine/tests/hmotnost-tester.test.ts` (28), `voda-tester.test.ts` (27), `kondenzace-tester.test.ts` (35).
Spuštění: `npx vitest run packages/engine/tests/*-tester.test.ts`. Výsledek: 90 testů, 1 padá.

## Padá (chyba enginu)

1. **kondenzace: vrstva bez `mu` i bez `sdM` projde** (`kondenzace-tester`, test „vrstva bez μ i bez sdM je chyba“).
   - Vstup: `skladba: [{ id, tloustkaMm: 50, lambda: 0.04 }]`, jinak platný.
   - Dokumentace (kap. S): `mu` 1–10⁷ **nebo** `sdM`, tedy jedno z nich je povinné; výchozí hodnota se neuvádí.
   - Engine: `sdVrstvy` bere chybějící μ jako 1 (`kondenzace.ts` ř. 127), vrstva je tedy propustná jako vzduch.
   - Proč je to podstatné: zapomenutá hodnota u parozábrany zamlčí kondenzaci (výsledek BEZ_KONDENZACE místo varování).
   - Oprava: chybějící obě pole = NEPLATNY_VSTUP s polem `skladba[i].mu`.

## Poznámky (bez padajícího testu)

- `HUSTOTA_KG_L.nafta` = 0,845 (podle kap. Q „horní mez“), karta K-HMOT-0005 má jako výpočetní hodnotu 0,832 (střed) a ruční příklad 70 l → 58,2 kg. Engine drží dokumentaci kap. Q; test ověřuje 0,845. Nesoulad karta × kapitola k rozhodnutí hlavního vlákna (rozdíl 1,6 %, na bezpečné straně).
- `tlakNasycenePary` vrací Pa (kap. S uvádí konstantu A v hPa, jednotku funkce nezmiňuje); testováno v Pa, protože Glaser počítá v Pa.
- `doliti` v planVody je z denní simulace (dny 3, 5, 7, 9 v ručním příkladu), ne `ceil(naCestuL / nádrž) − 1`; shoduje se s doplňkem R.

## Moje omyly opravené v testech

- NAD_3500 u `maxKg` 5 000 je správně (platí „maxKg nebo celek“); `tlakNasycenePary(−10)` je nad vodou 286,7 Pa, ne 259 (led); počet dolití 4, ne 3; rosný bod leží ve skladbě i u izolace bez plechu (info, ne chyba).
