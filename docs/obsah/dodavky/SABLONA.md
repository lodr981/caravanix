# Šablona dat katalogu dodávek (hlavní vlákno, 30. 11. 2026)

Každá skupina značek zapíše `docs/obsah/dodavky/<skupina>.json` přesně v tomto tvaru (UTF-8, české texty vlastními slovy, bez citací delších než jedna věta):

```json
{
  "skupina": "stellantis",
  "datum": "2026-11-30",
  "modely": [
    {
      "id": "ducato-x250",
      "znacka": "Fiat",
      "model": "Ducato",
      "generace": "X250",
      "od": 2006, "do": 2014,
      "dvojcata": ["Citroën Jumper II", "Peugeot Boxer II"],
      "motory": ["fiat-2-3-multijet-f1ae"],
      "poznamka": "krátce: co je pro vestavbu podstatné (např. výška, rozvor jen obecně)",
      "zdroje": [{ "nazev": "", "url": "", "misto": "", "stav": "O|S|N" }]
    }
  ],
  "motory": [
    {
      "id": "fiat-2-3-multijet-f1ae",
      "nazev": "2.3 Multijet",
      "kod": "F1AE…",
      "palivo": "nafta",
      "objemCm3": 2287,
      "vykonyKw": [96, 110],
      "euro": ["4", "5"],
      "od": 2006, "do": 2014,
      "rozvod": { "typ": "remen|retez|kola", "vymenaKm": 0, "vymenaLet": 0, "poznamka": "", "zdroje": [] },
      "olej": { "specifikace": ["…"], "viskozita": "", "objemL": 0, "intervalKm": 0, "intervalMesicu": 0, "poznamka": "", "zdroje": [] },
      "pozor": [
        { "text": "slabé místo vlastními slovy", "sila": "dolozeno|caste-potize|nedolozeno", "zdroje": [] }
      ],
      "nedoporucit": { "text": "jen když je doloženo (svolávací akce, technický bulletin, nezávislý test, statistika poruch)", "zdroje": [] },
      "myty": [
        { "tvrzeni": "co se tvrdí na fórech", "pravda": "co doložitelně platí", "zdroje": [] }
      ]
    }
  ]
}
```

Pravidla:
- `0` nebo chybějící pole = nezjištěno; nic nedomýšlej. Čísla (intervaly, objemy, specifikace oleje) jen z otevřené stránky výrobce (servisní plán, návod k obsluze, technické údaje), oficiálního dealera nebo dodavatele oleje s doporučením podle vozu (Castrol, Mobil, Liqui Moly, Shell – vyhledávač oleje), nebo ze zdroje, který výrobce cituje. U každého zdroje `stav` O (otevřeno), S (úryvek nebo sekundární), N (neotevřeno).
- `sila`: „dolozeno“ = svolávací akce (KBA, EU Safety Gate, výrobce), technický bulletin, nezávislý test nebo statistika (ADAC Pannenstatistik, TÜV-Report, DEKRA, auto motor und sport, Auto Bild, Which?); „caste-potize“ = shodně v odborném tisku nebo u nezávislých dílen bez statistiky; „nedolozeno“ = jen fóra (pak to jen zapiš jako téma, nevydávej za fakt).
- `nedoporucit` jen se silou „dolozeno“. Jinak pole vynech.
- Mýty: tvrzení z fór a od prodejců (např. „řetěz vydrží celý život motoru“, „longlife interval stačí i při krátkých jízdách“, „olej podle viskozity, specifikace je jedno“) a co k nim říká doložitelný zdroj.
- Značky neutrálně: žádné hodnocení „nejlepší“ ani reklama, jen fakta se zdrojem.
