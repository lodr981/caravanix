---
id: K-SPOTR-0044
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina elektronika: příkon mobilního routeru LTE a 5G na 12 V podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Měření výrobce při 12 V: klid s datovým připojením, datové připojení s jedním zařízením v LAN a maximum (plná rychlost mobilních dat, Wi-Fi, vysoká zátěž CPU; u 5G navíc GPS a USB). Výrobce upozorňuje, že spotřeba se mění s rychlostí přenosu a podmínkami."
zdroje:
  - typ: test
    nazev: "Teltonika RUT240 Power Consumption (wiki výrobce, revize oldid=136128)"
    url: "https://wiki.teltonika-networks.com/view/RUT240_Power_Consumption"
    misto: "Tabulky 12 V: Idle + mobile data on 74 mA / 0,88 W; Mobile data on + 1 LAN device 125 mA / 1,50 W; 2 LAN + high CPU + max speed LTE + WiFi 346 mA / 4,15 W"
    datum-overeni: 2026-11-29
  - typ: test
    nazev: "Teltonika RUT950 Power Consumption (wiki výrobce, revize oldid=136135)"
    url: "https://wiki.teltonika-networks.com/view/RUT950_Power_Consumption"
    misto: "Tabulky 12 V: Idle + mobile data on 137 mA / 1,64 W; + 1 LAN device 158 mA / 1,90 W; 4 LAN + high CPU + max speed LTE + WiFi 462 mA / 5,54 W"
    datum-overeni: 2026-11-29
  - typ: test
    nazev: "Teltonika RUTX50 (5G) Power Consumption (wiki výrobce, revize oldid=154876)"
    url: "https://wiki.teltonika-networks.com/view/RUTX50_Power_Consumption"
    misto: "Tabulky 12 V: Idle + mobile data on 432 mA / 5,18 W; + 1 LAN device 454 mA / 5,45 W; max speed 5G NSA + 5 LAN + high CPU + WiFi + GPS + USB 1351 mA / 16,21 W"
    datum-overeni: 2026-11-29
vypocet: "Bez přepočtu, výrobce uvádí W i mA. LTE: typická 1,9 W (RUT950 s datovým spojením a jedním zařízením), rozsah 0,88–5,54 W. 5G: typická 5,45 W (RUTX50 s jedním zařízením), rozsah 5,18–16,21 W."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0044-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- |
| router-lte | 1,9 | 0,88–5,54 | null | RUT240 0,88 / 1,50 / 4,15 W; RUT950 1,64 / 1,90 / 5,54 W |
| router-5g | 5,45 | 5,18–16,21 | null | RUTX50 5,18 / 5,45 / 16,21 W |

**Na co si dát pozor.**
- Všechny tři modely jsou od jednoho výrobce (průmyslové routery, které výrobce měří a zveřejňuje). Domácí LTE routery na 230 V (s adaptérem) mají ztráty adaptéru navíc; ty jsem nehledal.
- Router obvykle běží celý den, ale zdroj to neříká, proto `hodinDenne` null. 24 h × 1,9 W = 46 Wh denně.
- 5G router bere proti LTE asi trojnásobek, i když nic nepřenáší (5,18 W v klidu).
