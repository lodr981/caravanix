#!/usr/bin/env bash
# Nasazení nové verze Caravanixu z počítače s repozitářem (stejná pravidla jako rozvadix):
#   - nasadí jen commit, který je v origin/main (výchozí: origin/main), nikdy větev;
#   - odmítne verzi, která nemá to, co už na serveru běží (nevrátí novější práci);
#   - před nahráním místně projdou testy a sestavení (NASADIT_BEZ_KONTROLY=1 je přeskočí);
#   - archiv s konci řádků LF, sestavení na serveru, zápis VERZE, kontrola https://<doména>/verze.txt.
# Použití (Git Bash):
#   CARAVANIX_HOST=root@<ip> CARAVANIX_URL=https://caravanix.cz bash deploy/nasadit.sh [commit]
#   NASADIT_NANECISTO=1 … jen vypíše, co by udělal. První instalace na prázdný server: NASADIT_PRVNI=1 (pak na serveru deploy/install.sh).
# Klíč: CARAVANIX_KEY (výchozí ~/.ssh/caravanix_vps), složka na serveru: CARAVANIX_DIR (výchozí /opt/caravanix).
set -euo pipefail

HOST="${CARAVANIX_HOST:?nastavte CARAVANIX_HOST=root@<ip serveru> (docs/NASAZENI.md)}"
URL="${CARAVANIX_URL:?nastavte CARAVANIX_URL=https://<doména>}"
KEY="${CARAVANIX_KEY:-$HOME/.ssh/caravanix_vps}"
DIR="${CARAVANIX_DIR:-/opt/caravanix}"
SSH=(ssh -i "$KEY" -o BatchMode=yes -o ConnectTimeout=15 "$HOST")
cd "$(dirname "$0")/.."

[ -n "${NASADIT_BEZ_FETCH:-}" ] || git fetch -q origin
MAIN=$(git rev-parse --verify origin/main^{commit})
TARGET=$(git rev-parse --verify "${1:-origin/main}^{commit}")
SHORT=$(git rev-parse --short "$TARGET")

if ! git merge-base --is-ancestor "$TARGET" "$MAIN"; then
  echo "Odmítnuto: $SHORT není v origin/main. Na server jde jen main pushnutý na GitHub." >&2
  exit 2
fi

rc=0
SERVER=$("${SSH[@]}" "cat $DIR/VERZE 2>/dev/null") || rc=$?
if [ "$rc" -eq 255 ]; then
  echo "Odmítnuto: server $HOST není dostupný přes ssh – nevím, co na něm běží." >&2
  exit 5
fi
SERVER="${SERVER%% *}"
if [ -z "$SERVER" ] && [ -z "${NASADIT_PRVNI:-}" ]; then
  echo "Odmítnuto: na serveru chybí $DIR/VERZE, nejde ověřit, že nasazení nevrátí novější práci." >&2
  echo "První nahrání: NASADIT_PRVNI=1 bash deploy/nasadit.sh, pak na serveru deploy/install.sh (docs/NASAZENI.md)." >&2
  exit 6
fi
if [ -n "$SERVER" ] && ! git merge-base --is-ancestor "$SERVER" "$TARGET" 2>/dev/null; then
  echo "Odmítnuto: na serveru běží $SERVER a ten v $SHORT není – nasazení by vrátilo novější práci." >&2
  exit 3
fi

SUBJECT=$(git log -1 --format=%s "$TARGET")
if [ -n "${NASADIT_NANECISTO:-}" ]; then
  echo "nanečisto: nasadil bych $SHORT ($SUBJECT) na $HOST:$DIR, na serveru ${SERVER:-nic}"
  exit 0
fi

if [ -z "${NASADIT_BEZ_KONTROLY:-}" ]; then
  echo "Místní kontrola (testy a sestavení)…"
  npm test --silent >/dev/null
  npm run build --silent >/dev/null
fi

TAR=$(mktemp)
trap 'rm -f "$TAR"' EXIT
git -c core.autocrlf=false archive --format=tar -o "$TAR" "$TARGET"
echo "Nahrávám $SHORT…"
"${SSH[@]}" "mkdir -p $DIR && tar -x --overwrite -C $DIR" < "$TAR"
VERZE="$SHORT (main) $(date +%F)"
if [ -n "${NASADIT_PRVNI:-}" ]; then
  "${SSH[@]}" "echo '$VERZE' > $DIR/VERZE"
  echo "Nahráno. Na serveru teď spusťte: cd $DIR && DOMAIN=<doména> ./deploy/install.sh (docs/NASAZENI.md)."
  exit 0
fi
"${SSH[@]}" "cd $DIR && echo '$VERZE' > VERZE && VERZE='$VERZE' docker compose up -d --build --wait" | tail -3
STAV=$(curl -fsS "$URL/verze.txt" || true)
echo "Stav: $STAV"
case "$STAV" in "$SHORT"*) echo "Nasazeno: $SHORT – $SUBJECT" ;; *) echo "Kontrola verze selhala (čekal jsem $SHORT)" >&2; exit 4 ;; esac
