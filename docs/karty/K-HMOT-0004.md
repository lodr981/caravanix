---
id: K-HMOT-0004
trida: A
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Pro dobrou přilnavost řízené nápravy (řiditelnost a brzdění) nesmí být podle příručky přestavbáře na podvozku Fiat Ducato zatížení přední nápravy za žádných podmínek menší než 40 % ani větší než 70 % celkové hmotnosti."
hodnota: 40
jednotka: "% celkové hmotnosti (minimum přední nápravy)"
rozsah: [40, 70]
podminky: "Zdroj je příručka přestavbáře Swift Group (Autocruise van conversion, technical handbook, vydáno 07/2015) na podvozku Fiat Ducato, NE příručka výrobce podvozku (Fiat Body Builder Guide). Platí pro uvedené vozy; jiný podvozek nebo rok může mít jiné procento. Kalkulačka má hodnotu brát jako varování a výchozí práh, uživatel má ověřit příručku výrobce svého podvozku."
zdroje:
  - typ: navod
    nazev: "Swift Group, Autocruise Van Conversion Technical Handbook (issued July 2015, 2016 tech book)"
    url: "https://www.Swiftgroup.co.uk/media/jyxpoagb/2016_van_conversion_tech_book.pdf"
    misto: "oddíl o hmotnostech a tažení (strana 5 podle číslování stránky): 'the load on the front axle, under all conditions, must not be less than 40% or more than 70% of the total weight'"
    datum-overeni: 2026-11-30
vypocet: "Podíl přední nápravy = F / M; práh F / M >= 0,40. Příklad: M = 3 300 kg, F = 1 250 kg, 1 250 / 3 300 = 37,9 % < 40 % = varování."
pouzito-v: [kalkulacka-hmotnost-napravy]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-HMOT-0004-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: oficiální podklad výrobce podvozku (Fiat Body Builder Guide, Mercedes BEG/Aufbaurichtlinien, Ford BEMM) jsme neotevřeli: weby Mercedes vracejí robotovi 403 nebo přesměrování bez obsahu, Ford BEMM je jen na žádost (BEMM2@ford.com), Fiat BBG nenalezen. Procento 42 % z úryvku vyhledávání (Ducato, tažení) nebylo na otevřené stránce ověřeno (N). Karta třídy A čeká na schválení Radkem; doporučuji ji držet jako náhradní, dokud se nenajde příručka výrobce. Text citován z PDF stažené přes WebFetch a převedeného na text.
