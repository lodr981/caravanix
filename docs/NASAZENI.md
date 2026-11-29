# Nasazení Caravanixu na hosting (připraveno 29. 11. 2026, stejně jako rozvadix)

Caravanix je **statický web** (Astro, bez databáze, bez přihlašování, bez tajných klíčů). Na server se nahraje repozitář, Docker v něm sestaví web a jeden kontejner s **Caddy** ho servíruje včetně HTTPS. Postup kopíruje rozvadix (`E:\rozvadix\deploy\`): `deploy/install.sh` na první instalaci, `deploy/nasadit.sh` z počítače na každou další verzi. **Nic není nasazené** – čeká na Radkovo rozhodnutí (dole).

## Co je v repozitáři

| Soubor | Co dělá |
| --- | --- |
| `Dockerfile` | 1. Node 22: `npm ci`, `npm run build` (s `SITE_URL` pro náhledy odkazů), zapíše `verze.txt`. 2. Caddy 2: servíruje `apps/web/dist`. |
| `deploy/caddy-web.caddy` | Společné nastavení: `/` → `/cs/`, komprese, bezpečnostní hlavičky, `noindex` po dobu zkušebního provozu, dlouhé cache pro `/_astro/*`, stránka 404. |
| `deploy/Caddyfile` | Varianta A: doména z `.env` s automatickým HTTPS, `www.` přesměruje na hlavní doménu. |
| `deploy/Caddyfile.za-proxy` | Varianta B: jen HTTP uvnitř serveru, HTTPS řeší přední Caddy. |
| `docker-compose.yml` | Varianta A: porty 80 a 443, svazky na certifikáty. |
| `docker-compose.ip.yml` | Varianta C: jen IP a port (HTTP), bez domény. |
| `docker-compose.za-proxy.yml` | Varianta B: připojí se do docker sítě předního Caddy pod jménem `caravanix`, lokálně port 8081 na kontrolu. |
| `deploy/install.sh` | První instalace na čisté Ubuntu/Debian: Docker, `.env`, sestavení a spuštění. |
| `deploy/nasadit.sh` | Další verze z počítače: jen commit z `origin/main`, nevrátí novější verzi ze serveru, místní testy a build, nahrání archivu, sestavení, kontrola `https://<doména>/verze.txt`. |
| `apps/web/public/robots.txt` | Zkušební provoz: `Disallow: /` (vyhledávače zatím ne). |

## Varianta A – vlastní server (doporučeno, odděleně od rozvadixu)

1. Malý VPS v EU s Ubuntu (na statický web stačí nejmenší tarif). DNS záznam **A** pro `caravanix.cz` i `www.caravanix.cz` na IP serveru.
2. Na serveru (root): `mkdir -p /opt/caravanix`.
3. Z počítače (Git Bash, ve složce `E:\caravanix\caravanix`) nahrát první verzi:
   `CARAVANIX_HOST=root@<ip> CARAVANIX_URL=https://caravanix.cz NASADIT_PRVNI=1 bash deploy/nasadit.sh`
4. Na serveru: `cd /opt/caravanix && DOMAIN=caravanix.cz ./deploy/install.sh` → běží na `https://caravanix.cz`.
5. Každá další verze (po pushi na GitHub): `CARAVANIX_HOST=root@<ip> CARAVANIX_URL=https://caravanix.cz bash deploy/nasadit.sh`

SSH klíč: výchozí `~/.ssh/caravanix_vps` (jiný přes `CARAVANIX_KEY`). Zálohy nejsou potřeba – vše je v gitu.

## Varianta B – na stejném serveru jako rozvadix

Rozvadix na svém serveru drží porty 80/443 svým Caddy, proto Caravanix běží za ním:

1. DNS záznam **A** pro `caravanix.cz` (i `www`) na IP serveru rozvadixu.
2. Nahrát jako ve variantě A, bod 3, do `/opt/caravanix`.
3. Na serveru: `cd /opt/caravanix && DOMAIN=caravanix.cz ZA_PROXY=1 ./deploy/install.sh` (připojí se do sítě `rozvadix_default`; jiná síť přes `PROXY_SIT=`).
4. **Změna v rozvadixu** (jeho repozitář, jeho nasazení – rozhodnutí patří k rozvadixu): do `E:\rozvadix\deploy\Caddyfile` přidat
   ```
   caravanix.cz {
   	reverse_proxy caravanix:80
   }
   www.caravanix.cz {
   	redir https://caravanix.cz{uri} permanent
   }
   ```
   a nasadit rozvadix (`docker compose up -d caddy` po nahrání). Caddy rozvadixu pak vyřídí certifikát i pro caravanix.
5. Další verze stejně jako ve variantě A, bod 5.

Výhoda B: žádný další server. Nevýhoda: oba weby závisí na jednom serveru a změně v rozvadixu.

## Varianta C – jen IP a port, bez domény (zvoleno 29. 11. 2026 na vyzkoušení)

Na serveru rozvadixu vedle něj, bez zásahu do rozvadixu: `http://<ip-serveru>:8081/cs/` (HTTP, bez certifikátu).

- První instalace: `CARAVANIX_HOST=root@<ip-serveru> CARAVANIX_KEY=~/.ssh/rozvadix_vps CARAVANIX_URL=http://<ip-serveru>:8081 NASADIT_PRVNI=1 bash deploy/nasadit.sh`, pak na serveru `cd /opt/caravanix && JEN_IP=1 SITE_URL=http://<ip-serveru>:8081 ./deploy/install.sh`.
- Další verze: totéž bez `NASADIT_PRVNI=1`.
- Přechod na doménu později: v `/opt/caravanix/.env` přepnout na variantu A nebo B a `docker compose up -d --build`.

## Co je potřeba před spuštěním pro veřejnost (ne teď)

- Smazat `X-Robots-Tag` v `deploy/caddy-web.caddy`, upravit `robots.txt`, zrušit `noindex` na stránkách (`Zaklad.astro`) a doplnit sitemapu – až po schválení obsahu (brány alfy v `npm run check`).
- Lighthouse (zatím odložený) a kontrola náhledů odkazů na skutečné doméně.

## Ověřeno lokálně

`SITE_URL=https://caravanix.example npm run build` – 43 stránek, `og:image` s plnou adresou, `404.html`, `robots.txt`. Skripty prošly kontrolou syntaxe (`bash -n`). Docker image se lokálně nesestavoval (Docker Desktop neběžel) a na žádný server se nic nenahrávalo.
