---
id: K-SPOTR-0010
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, trvalý odběr: zapnutý sinusový měnič 12 V → 230 V bez zátěže bere z baterie asi 4 W (250 VA) až 20 W (3 000 VA), typicky 10 W (1 200 VA), 24 h denně; indukční vařič v pohotovosti do katalogu nedávám (hodnota ve W v datasheetu nenalezena)."
hodnota: 10
jednotka: "W (spotřeba naprázdno, strana 12 V)"
rozsah: [4, 20]
podminky: "Měnič zapnutý, bez zátěže, napětí baterie 12 V, výchozí režim (ne úsporný). Hodnota je odběr ze strany baterie, proto se v kalkulačce nedělí účinností měniče (napajeni 12V). V úsporném režimu (ECO, AES, Search) je odběr menší. Vypnutý měnič se nezadává."
zdroje:
  - typ: datasheet
    nazev: "Victron Energy: Phoenix Inverter VE.Direct 250VA–1200VA, datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-Phoenix-Inverter-VE.Direct-250VA-1200VA-EN.pdf"
    misto: "s. 2, tabulka: Zero-load power 12/24/48 V – 12/250 4,2 W; 12/375 5,6 W; 12/500 6 W; 12/800 6,5 W; 12/1200 10 W; 12/1600 12 W. Default zero-load power in ECO mode 0,8–1 W (12 V). Sloupce se v textu PDF rozpadají; přiřazení podle pořadí modelů v záhlaví."
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Victron Energy: Phoenix Inverter 1200VA–5000VA, datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-Phoenix-Inverter-1200VA-5000VA-EN.pdf"
    misto: "s. 2, Inverter: Zero load power 12 V – C12/1200 8 W, C12/1600 8 W, C12/2000 9 W, 12/3000 20 W; Zero load power in AES mode 12/3000 15 W. Stejný zdroj jako K-LEKCE-0015 (ověřeno)."
    datum-overeni: 2026-11-29
vypocet: "Typická 10 W = 12/1200 VE.Direct (C12/1200 8 W, C12/2000 9 W). Rozsah 4,2 → 4 W (12/250) až 20 W (12/3000). Za den 10 W × 24 h = 240 Wh (18,75 Ah z 12,8 V); 20 W × 24 h = 480 Wh (37,5 Ah, shodně s K-LEKCE-0015)."
pouzito-v: [katalog-spotrebicu, kalkulacka-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0010-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- |
| menic-naprazdno | 10 | 4–20 | 24 | Phoenix 12/250 4,2 W; 12/1200 10 W; C12/1200 8 W; C12/2000 9 W; 12/3000 20 W |

Čísla jsou stejná jako v K-LEKCE-0015 (lekce o měniči), tady jen jako položka katalogu, aby šla přidat mezi trvalé odběry. `hodinDenne` 24, protože měnič bere stále, dokud je zapnutý.

**Co se nepodařilo doložit.**
- **Indukční vařič v pohotovosti:** v rozpočtu jsem nenašel datasheet s hodnotou ve W. Návod Caso Touch 2000 (technická data na https://www.manualslib.de/manual/1140399/Caso-Design-Touch-2000.html?page=44, jen ve výsledku hledání) uvádí u pohotovosti „podle ErP Level 2“ bez čísla. Podle zadání proto do katalogu nevkládám. Mez ErP pro pohotovost je v nařízení, ne v datasheetu; nařízení jsem neotevřel.
- Levné měniče bez datasheetu: nehledáno (bez datasheetu není zdroj), stejně jako u K-LEKCE-0015.
- Další klidové odběry, které stojí za zmínku a mají zdroj: vypnuté topení Autoterm AIR 30–40 mA a VarioHeat v pohotovosti 0,004 A (K-SPOTR-0007). Do katalogu jako samostatné položky nedávám (nejsou v zadání).
