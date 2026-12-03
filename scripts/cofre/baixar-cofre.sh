#!/bin/bash
# baixa o cofre (lucas-cofre/) para a pasta atual, mantendo as subpastas; o que ja existe com o mesmo tamanho e pulado
# uso: cd pasta-destino && bash ~/Downloads/baixar-cofre.sh [subpasta/]
TOKEN=${COFRE_TOKEN:-'cole-o-token-aqui'}
SITE=${COFRE_SITE:-https://bjjreplay.com.br/api/service}
curl -s --fail -H "X-Service-Token: $TOKEN" "$SITE/cofre?prefixo=$(python3 -c 'import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))' "${1:-}")" \
  | python3 -c 'import json,sys
for a in json.load(sys.stdin)["arquivos"]:
    if not a["caminho"].endswith("/") and a["caminho"] != ".keep": print(a["tamanhoBytes"], a["caminho"], sep="\t")' \
  | while IFS=$'\t' read -r tam f; do
  if [ -f "$f" ] && [ "$(wc -c < "$f" | tr -d ' ')" = "$tam" ]; then echo "ja tem $f"; continue; fi
  U=$(curl -s -X POST "$SITE/download-url" -H "X-Service-Token: $TOKEN" -H "Content-Type: application/json" \
    -d "$(python3 -c 'import json,sys;print(json.dumps({"objectKey":sys.argv[1],"ttl":86400}))' "$f")" \
    | python3 -c 'import json,sys;print(json.load(sys.stdin)["url"])')
  mkdir -p "$(dirname "$f")"
  curl -s --fail -o "$f" "$U" < /dev/null && echo "ok $f" || echo "FALHOU $f"
done
