# Logo Caravanixu

**Vybrán koncept A „Bublina“**: trubička vodováhy s měděnou bublinou a slovo „caravanix“ kreslené jednou linkou, tečka nad „i“ je druhá bublina. Proč: jen ten nese příběh webu (rovnováha energie i hmotnosti na nápravách, vyrovnání auta v kempu), bublina je doslova vzduch a v 16 px zůstane čitelná.

| Koncept | Myšlenka | Proč ne |
| --- | --- | --- |
| A Bublina (vybraný) | vodováha: rovnováha, vzduch, hravá bublina; mezery v obrysu jsou rysky | |
| B Vlnka (`koncept-b-vlnka.svg`) | vlna = cesta, voda i střídavý proud, nad ní měděné slunce; slovo IBM Plex Sans 600 v křivkách | slunce nad vlnou je cestovatelské klišé, v 16 px jen klikyhák |
| C Spoj (`koncept-c-spoj.svg`) | monogram „cx“: křížení vodičů s měděným uzlem spoje | chytré, ale chladné a technické, „c×“ připomíná zavírací křížek |

Srovnání všech tří: `koncepty.png`. Hlavička na webu: `hlavicka-{360,1280}-{svetly,tmavy}.png`.

**Kde je:** geometrie jen v `packages/ui/src/logo.ts`; komponenta `Logo` (`variant` full / mark / icon, `size`, `title`); favicon a ikona plochy `node tools/design/logo.mjs`; náhledy odkazů `node tools/og.mjs`.

## Pravidla použití

- **Ochranná zóna:** kolem loga volno aspoň na výšku trubičky (asi 4/5 výšky loga se slovem). Nic do ní nezasahuje.
- **Minimální velikost:** logo se slovem 120 px šířky; samotná trubička (`mark`) od 24 px; pod 24 px jen `icon` (favicon 16 a 32 px).
- **Barvy:** obrys = barva textu (`text`: #1B1815 světlý, #F2EDE5 tmavý), bublina a tečka = jasná měď (`copper`: #B4652F / #D4864D). Na tmavém displeji `displayText` a `displayAccent`. Jednobarevně (vše v barvě textu) jen tam, kde barva nejde. PNG ikony mají tmavou dlaždici displeje.
- **Nedělat:** neměnit poměr stran, neotáčet, obrys nebarvit mědí, nepřidávat stín ani obrys, nenahrazovat slovo písmem.
- **Přístupnost:** v odkazu je logo dekorativní a název nese odkaz (`aria-label`); samostatně `title="Caravanix"`.
