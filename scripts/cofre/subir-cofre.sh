#!/bin/bash
# sobe tudo da pasta atual (e subpastas) para lucas-cofre/ no Cloudflare
# uso: cd pasta-dos-arquivos && bash ~/Downloads/subir-cofre.sh
TOKEN='cole-o-token-aqui'
find . -type f ! -name '.DS_Store' | while read -r f; do
  f="${f#./}"
  U=$(curl -s -X POST https://bjjreplay.com.br/api/service/upload-url \
    -H "X-Service-Token: $TOKEN" -H "Content-Type: application/json" \
    -d "$(python3 -c 'import json,sys;print(json.dumps({"objectKey":"lucas-cofre/"+sys.argv[1],"ttl":86400}))' "$f")" \
    | python3 -c 'import json,sys;print(json.load(sys.stdin)["url"])')
  curl -s --fail -o /dev/null --upload-file "$f" "$U" < /dev/null && echo "ok $f" || echo "FALHOU $f"
done
