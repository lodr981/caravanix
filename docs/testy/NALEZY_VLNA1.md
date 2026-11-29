# Nálezy testera – vlna 1 (29. 11. 2026)

Testy: `packages/engine/tests/kriteria-prurezu-tester.test.ts` (kriteriaPrurezu, 36 testů, vše prochází) a `packages/engine/tests/kontrola-zapojeni.test.ts` (kontrolaZapojeni a nové výstupy `odberA` / `nabijeniA`, 74 testů, 2 padají). Psáno ze zadání: `docs/KALKULACKA_PRUREZU.md` (oddíl „Dvě kritéria vedle sebe“) a `docs/KALKULACKY_ALFA.md` (kapitoly H, I, K a N).

## Rozpor kód × zadání (testy padají)

**N1 POJISTKA_NAD_KABEL přes navrhZapojeni nikdy nenastane (podstatné: chybí varování).**
Vstup: úplné zapojení 12 V se spotřebičem `vyrobce: "victron-smart-12-1600"`, 1300 W, 3 m, 3 %. Kabel `rozvod-smart1600` má podle výrobce 70 mm², ten v řadě v1.1 snese nejvýš 200 A, výrobce předepisuje 250 A (`navrhSVyrobcem` vrací `pojistkaNadKabel: true`).
Čekáno: `POJISTKA_NAD_KABEL` (varování) s tímto kabelem. Dostal: `POJISTKY_V_MEZI` (ok). Ve `vysledek` schématu je pojistka 150 A z výpočtu a `maxPojistka` 200 A a příznak `pojistkaNadKabel` tam chybí, takže porovnání pojistka > max. pojistka nemůže nikdy vyjít. Sekce „Kontrola schématu“ nahradila dřívější hlášky, proto se upozornění „platí návod výrobce a odborník“ k uživateli nedostane. Zadání („pojistka kabelu (po tabulce výrobce) > max. pojistka“) jde číst oběma způsoby. Rozhodne hlavní vlákno. Doporučuji pravidlo navázat na `pojistkaNadKabel`.

**N2 Neplatné `pocetBaterii` kontrola tiše přijme.**
Vstup: úplné zapojení s `pocetBaterii` 0, 3, 1,5, −1, `"2"`, `null` nebo NaN. Čekáno podle obecného pravidla kapitoly (vstup mimo rozsah → `NEPLATNY_VSTUP`, pole `pocetBaterii`): chyba. Dostal: `stav: "ok"` bez `DVE_BATERIE`. Hodnota `"2"` (třeba z URL) tak bez upozornění ztratí informaci o dvou bateriích. Závažnost nízká.

## Nejasnosti v zadání (testy je nekódují, kód je na bezpečné straně)

- **N3 Prázdné „ok“.** Bez stejnosměrných kabelů (prázdná sestava) nebo s kabelem, který nemá průřez (měnič 5000 W, spotřebič 3000 W), kód vynechá `POJISTKY_U_ZDROJE` a `POJISTKY_V_MEZI`. Doslova podle tabulky („žádný z předchozích nálezů“, „žádná taková pojistka“) by tam měly být jako ok (s `pocet` 0). Navrhuji do zadání dopsat, že ok se ukáže jen tehdy, když je co kontrolovat a všechny kabely mají průřez.
- **N4 Prázdné úplné zapojení dává blok.** Hlavní vedení s proudem 0 A dostane od `navrhVodice` `NEPLATNY_VSTUP` a kontrola z toho udělá `KABEL_BEZ_PRUREZU` (blok) a k tomu `HLAVNI_POJISTKA` 1 A. Zadání v závorce uvádí jen hlavní vedení a „ani 120 mm²“. Když web začíná s prázdnou sestavou, uživatel uvidí blok hned na začátku. Je potřeba rozhodnout.
- **N5 Hlavní vedení a pojistka na špatné straně.** Doslova by `baterie-sbernice` (`pojistkaU: "zadna"`, začíná v baterii) spadlo pod `POJISTKA_NA_SPATNE_STRANE`. Kód ho správně nehlásí (jistí ho prvek hlavní pojistka), test to tak čeká. Do zadání chybí věta „kabely s pojistkaU zadna řeší POJISTKA_CHYBI“.
- **N6 Pravidla nedosažitelná vstupem.** `POJISTKA_CHYBI` a pojistku na špatné straně v úplném zapojení navrhZapojeni nikdy nevytvoří. Test je ověřuje podvrženým projektem (obalené `navrhZapojeni`, které podle zadání kontrola volá). Zadání to nezakazuje, jen upozorňuji, že ve skutečném provozu jde o pojistku proti budoucí chybě.
- **N7 Drobnosti rozhraní.** Zadání neříká, který proud nese `REGULATOR_NAD_100A` (kód: proud z panelů `proudSolaruA`, test to tak čeká), ani že každý kód je jednou položkou se seznamem kabelů (kód to tak dělá, test to čeká). `kriteriaPrurezu` vrací navíc `ubytekNaOteplenProc`, které zadání neuvádí. Test ho ověřuje podle komentáře rozhraní (úbytek na `prurezOteplen`).

## kriteriaPrurezu

Bez nálezu. Na celé mřížce golden testu v1.1 (přes 100 000 platných vstupů a hrany kolem f / 1,25 a kolem každého MM) sedí obě kritéria, plocha, úbytky, `rozhodlo` (při shodě „ubytek“) a `shoda` s referencí v1.1 a výsledek s `navrhVodice`. Chyby (`NEPLATNY_VSTUP`, `HLAVNI_VEDENI` s proudem, `ANI_120_NESTACI`) a ošklivé vstupy dopadají stejně jako u `navrhVodice`.

## Vybavení (kap. O) a nastavení LiFePO4 (kap. P) – tester 29. 11. 2026

Testy: `packages/engine/tests/vybaveni-tester.test.ts` (vybaveni a limit okruhů navrhZapojeni, 65 testů, vše prochází) a `packages/engine/tests/lifepo4.test.ts` (nastaveniLifepo4 a čísla proti kartám K-LFP-0001 až 0012, 64 testů, 3 padají). Psáno ze zadání `docs/KALKULACKY_ALFA.md` (kapitoly O, P, H.1, J, D a I.3) a karet. Hodnoty v kódu (14,2 / 13,5 V, ×2 pro 24 V, 3,65 V na článek, 2 h, 0 mV/°C, 5 °C, 15 °C a 0,3C, 2 / 4–8 h, 1C, 0,5C) sedí s kartami; test čte karty z disku.

### Rozpor kód × zadání (testy padají)

**P1 Float z datasheetu nad absorpcí, i nad mezí článku, projde jako ok (podstatné: bezpečnost).**
Vstup: 12 V, 100 Ah, `datasheet: { floatV: 15.0 }` (bez absorpce; rozsah 12–15,5 V ho pustí). Čekáno podle zadání („floatV ≤ absorpceV“): NEPLATNY_VSTUP s polem `datasheet.floatV`, nebo float ≤ absorpce. Dostal: `stav: "ok"`, absorpce 14,2 V, float = storage 15,0 V (nad mezí 4 × 3,65 = 14,6 V), žádný blok a k tomu `NAPETI_DATASHEET` (ok). Stejně 24 V s `floatV: 30` (mez 29,2 V) a mírněji `floatV: 14.4` (nad výchozí absorpcí 14,2 V). Kontrola float ≤ absorpce se provádí jen, když jsou v datasheetu obě napětí, a `NAD_MEZ_CLANKU` hlídá jen absorpci. Uživatel, který opíše jen jedno číslo, dostane nastavení „storage 15 V“ označené jako v pořádku. Navrhuji porovnat float s výslednou absorpcí (i výchozí) a mez článku hlídat i pro float.

**P2 `datasheet` jiného typu než objekt se tiše ignoruje (nízká závažnost, na bezpečné straně).**
Vstup: `datasheet: "14,2"`. Čekáno podle obecného pravidla (vstup mimo rozsah → NEPLATNY_VSTUP s polem): chyba s polem `datasheet…`. Dostal: `stav: "ok"` s výchozími napětími a `NAPETI_PRIKLAD`. Uživatel aspoň vidí, že napětí jsou příklad. Rozhodne hlavní vlákno.

### Nejasnosti v zadání (testy je nekódují)

- **P3 MRAZ_BLOKOVAT při záporné mezi z datasheetu.** Zadání neříká, jakou `teplotu` položka nese, když datasheet uvede mez pod 0 °C (karta K-LFP-0004: „nikdy ne níž než 0 °C“). Kód vrací `minTeplotaNabijeniC` i `teplota` podle datasheetu (např. −10 °C) a vedle toho blok `TEPLOTA_POD_NULOU`. Test ověřuje `teplota` jen pro mez ≥ 0 °C.
- **O1 Vlastní okruh × pojmenovaný okruh se stejným id.** Položka „a“ bez okruhu (vlastní okruh „a“) a položka „b“ s `okruh: "a"` skončí v jednom okruhu `["a", "b"]`. Doslova podle zadání (okruh = id) to tak vyjde, ale „vlastní okruh“ jde číst i jinak. Do zadání by stačila věta, nebo kontrola kolize v kódu.
- **O2 Okruh nad 3 000 W.** `vybaveni` sčítá okruh bez horní meze (např. 2 × 2 000 W na jednom okruhu = 4 000 W), `navrhZapojeni` ho pak odmítne s polem `spotrebice[0].prikonW`. Zadání neříká, kdo má limit hlídat a co ukáže web. Běžný případ to není (12V okruh 3 000 W = 234 A).
