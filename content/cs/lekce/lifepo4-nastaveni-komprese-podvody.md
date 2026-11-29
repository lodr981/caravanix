---
titulek: "LiFePO4: nastavení nabíjení, komprese článků a podvody"
seoTitulek: "Nastavení nabíjení LiFePO4, komprese článků a falešná kapacita – Caravanix"
popis: "Jaké napětí absorpce a floatu nastavit v nabíječích lithiové baterie, proč vypnout teplotní kompenzaci, jak hlídat mráz a vyvažování, co říká výrobce článků o kompresi a jak poznat baterii s menší kapacitou, než slibuje štítek."
mytus: "„Lithium je lithium. Nabiju ho čímkoli a štítek nelže.“"
zasada: "Každý nabíječ nastavte podle návodu baterie a teplotní kompenzaci vypněte, nabíjení v chladu blokuje BMS, jednou za měsíc nechte baterii dojet do plna, z alternátoru nabíjejte jen přes booster a kapacitu ověřte měřením."
karty: [K-LFP-0001, K-LFP-0002, K-LFP-0003, K-LFP-0004, K-LFP-0005, K-LFP-0006, K-LFP-0007, K-LFP-0008, K-LFP-0009, K-LFP-0010, K-LFP-0011, K-LFP-0012, K-LEKCE-0002, K-LEKCE-0003]
kalkulacka: "/cs/nastaveni-lifepo4/"
poradi: 28
---
Lithiová baterie LiFePO4 vydrží tisíce cyklů, ale jen když ji všechny nabíječe ve voze nabíjejí tak, jak chce její výrobce. A když je opravdu taková, jakou ji prodejce popisuje. Tahle příručka projde obojí: co nastavit a čemu nevěřit. Návod na sestavení baterie z článků tu záměrně není. Hotovou baterii s BMS i baterii z článků nastavíte stejně.

## Co nastavit v každém nabíječi

Obytnou baterii obvykle nabíjí několik přístrojů: solární regulátor, booster z alternátoru, nabíječka z 230 V, někdy měnič s nabíječkou. V každém z nich nastavte stejné hodnoty:

- **Absorpční napětí.** Na tohle napětí nabíječ baterii dobije a chvíli ho drží. Jeden výrobce baterií uvádí pro baterii 12,8 V 14,2 V, pro 25,6 V 28,4 V. Když má nabíječ zvlášť napětí „bulk“, nastavte ho stejně.
- **Udržovací napětí (float).** Po nabití ho nabíječ drží: u téhož výrobce 13,5 V pro 12,8 V a 27,0 V pro 25,6 V. Režim „storage“ nastavte stejně jako float.
- **Doba absorpce.** Týž výrobce uvádí 2 hodiny.
- **Teplotní kompenzaci napětí vypněte**, nebo ji nastavte na 0 mV/°C. Olověná baterie ji potřebovala, lithiová ne.

Hodnoty výše jsou příklad jednoho výrobce. Platí vždy návod vaší baterie. Najdete v něm absorpci a float, někdy i ukončovací proud. Mez nabíjecího napětí samotného článku je 3,65 V, tedy 14,6 V pro čtyři články. Je to mez, ne doporučené nabíjecí napětí. Hodnoty pro vaše nabíječe sestaví [nástroj Nastavení nabíjení LiFePO4](/cs/nastaveni-lifepo4/).

## Mráz a chlad

Pod dolní teplotní mezí z datasheetu se baterie nesmí nabíjet. U jednoho výrobce je to +5 °C, u článků často 0 °C, nikdy méně. Rozhoduje teplota článků, ne vzduchu ve voze. Hlídat to musí BMS: nabíjení v chladu zablokuje sám, nebo vypne nabíječe přes jejich dálkové vypnutí. Spoléhat na to, že v mrazu nenabíjíte, nestačí. Podrobně to popisuje lekce [Nabíjení LiFePO4 v zimě](/cs/lekce/nabijeni-lifepo4-v-zime/).

Někteří výrobci omezují proud už nad nulou: jedna řada baterií pod +15 °C snese nejvýš 0,3 C, tedy 60 A u baterie 200 Ah. Jestli to platí pro vaši baterii, najdete v jejím datasheetu.

## Vyvažování: jednou za měsíc do plna

Články v baterii se časem trochu rozejdou. BMS je vyrovnává, když je baterie nabitá a nabíječ drží absorpci. Proto ji nechte jednou za měsíc dojet do plna a aspoň 2 hodiny v absorpci. Při každodenním cyklování výrobce doporučuje 4 až 8 hodin měsíčně. Když solár baterii celé týdny nedobije do plna (zima, stín), dobijte ji nabíječkou z 230 V.

## Odstavení vozu a skladování

Hotovou baterii ve stojícím voze buď udržujte nabitou, nebo ji nabijte téměř do plna a odpojte hlavním vypínačem. Klidové odběry (alarm, relé, pohotovost spotřebičů) ji jinak pomalu vybíjejí. Když BMS baterii vypne kvůli podpětí, zbývá v ní jen velmi málo. Dobijte ji hned, ne až na jaře.

Samotné články bez BMS ve skladu jsou jiný případ. Výrobce článků doporučuje 30 až 50 % nabití (3,0 až 3,3 V na článek), sucho, 0 až 35 °C a každých šest měsíců nabít a vybít.

## Komprese článků

Velké hranaté (prizmatické) články výrobce zkouší sevřené v přípravku silou asi 300 kgf a u jednoho běžného článku udává 6 000 cyklů při 25 °C. Datasheet je v tom ale nejednoznačný: u počtu cyklů píše „bez přípravku“, postup zkoušky přitom sevření předepisuje. Spolehlivý údaj, kolik cyklů vydrží článek bez sevření, tak nemáme. Jak sevření ve vlastní baterii vyvodit, změřit a udržet, datasheety nepopisují.

Prakticky to znamená: kupujete-li hotovou baterii, ptejte se výrobce, jak má články uložené. Stavíte-li z článků, řiďte se datasheetem svých článků a pouzdro s BMS nechte zkontrolovat odborníkem.

## Podvody a falešné parametry

Štítek je slib, ne měření. Německý časopis promobil přeměřil devět lithiových baterií do obytných vozů:

- **Kapacita:** pět z devíti mělo méně, než slibuje štítek, o 1 až 5 %.
- **Hmotnost:** dvě vážily asi 16,6 kg místo udaných 21 kg.
- **Trvalý proud:** jedna se při svém deklarovaném trvalém proudu silně hřála a v následné pauze nouzově vypnula.

Jak se bránit:

- **Kapacitu ověřte měřením.** Baterii nabijte do plna a nechte vyvážit, pak ji vybíjejte stálým proudem asi 0,5 C (100 A u 200 Ah) až do vypnutí BMS. Odebrané ampérhodiny ukáže [monitor baterie s bočníkem](/cs/lekce/monitor-baterie-bocnik/). V chladu vyjde méně, měřte kolem 20 až 25 °C.
- **Zvažte ji.** Výrazně lehčí baterie, než udává výrobce, je důvod se ptát.
- **Trvalý proud berte s rezervou.** Jeden výrobce doporučuje trvale odebírat nejvýš 1 C (200 A u 200 Ah) a nikdy víc, než dá BMS. Nad tím baterie potřebuje víc větrání.
- **Články „B-grade“ a přeznačené články** se ověřit dají jen těžko. Čísla k tomu nemáme. Kupujte u prodejce, který uvádí výrobce článků a dá k baterii datasheet.

## Na co nezapomenout

- **Alternátor jen přes booster.** Lithiová baterie má malý vnitřní odpor a vzala by si z alternátoru plný proud. Většina 12V alternátorů se na plný výkon přehřeje za víc než 5 minut. Nabíjejte přes booster nebo přes BMS s alternátorovým vstupem. Viz [Nabíjení z alternátoru](/cs/lekce/nabijeni-z-alternatoru/).
- **Utahovací moment.** Póly dotáhněte momentem z návodu (u jednoho výrobce 10 až 20 Nm podle modelu, u pólu článku méně než 8 Nm) izolovaným nářadím a maximum nepřekročte. Volný spoj se hřeje.
- **Pojistka hned u baterie.** Viz [Pojistka u baterie](/cs/lekce/pojistka-u-baterie/).
- **Dvě baterie paralelně** jen stejného typu a stáří. Viz [Dvě baterie paralelně](/cs/lekce/dve-baterie-paralelne/).

Výstup je podklad, ne revize. Platí návod vaší baterie a nabíječů.
