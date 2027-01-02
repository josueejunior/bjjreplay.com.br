#!/usr/bin/env bash
# Roteiro do "Pronto quando" do Lucas (P0101-1) contra a máquina de testes. Uso: api-teste.sh <TOKEN_SERVICO>
set -u
B=http://127.0.0.1:7113
TK="$1"
j() { curl -s -H 'content-type: application/json' "$@"; }
login() { j -X POST $B/api/auth/login -d "{\"email\":\"$1\",\"password\":\"$2\"}" | jq -r '.access_token // .accessToken // .token'; }
cadastra() { j -X POST $B/api/auth/signup -d "{\"email\":\"$1\",\"password\":\"teste123\",\"name\":\"$2\"}" >/dev/null; login "$1" teste123; }

A=$(cadastra aluno.teste.$RANDOM@exemplo.com "Aluno Teste"); O=$(cadastra adversario.teste.$RANDOM@exemplo.com "Adversario Teste")
IA=$(j $B/api/auth/me -H "authorization: Bearer $A" | jq -r '.id // .user.id'); IO=$(j $B/api/auth/me -H "authorization: Bearer $O" | jq -r '.id // .user.id')
echo "aluno=$IA adversario=$IO"
ent() { j -X POST $B/api/service/entregas -H "x-service-token: $TK" -d "{\"atletaId\":\"$1\",\"titulo\":\"Luta teste\",\"luta\":\"$2\",\"objectKey\":\"teste/$2-$1.mp4\"}" | jq -r .id; }
E1=$(ent $IA L1); E2=$(ent $IA L2); EO=$(ent $IO L1)
echo "entregas aluno=$E1,$E2 adversario=$EO"
bib() { j $B/api/biblioteca/$1 -H "authorization: Bearer $2" | jq -c '[.[].id_luta]'; }
av() { j -X POST $B/api/chamados/problema-na-luta -H "authorization: Bearer $1" -d "$2" -w ' HTTP%{http_code}'; echo; }

echo "--- 1. não sou eu: some só do aluno"
av $A "{\"entregaId\":\"$E1\",\"motivo\":\"nao_sou_eu\"}" | jq -Rr '.' | cut -c1-200
echo "biblioteca aluno: $(bib $IA $A)  adversario: $(bib $IO $O)"
echo "--- 2. edição ruim: continua"
av $A "{\"entregaId\":\"$E2\",\"motivo\":\"edicao_ruim\",\"detalhes\":[\"camera\",\"inicio_fim\"],\"texto\":\"corta antes do fim\"}" | cut -c1-200
echo "biblioteca aluno: $(bib $IA $A)"
echo "--- 3. GET do Mac"
CH=$(j "$B/api/service/chamados?tipo=problema_na_luta&status=recebido&limite=500" -H "x-service-token: $TK")
echo "$CH" | jq -c '.[] | {id, atletaId, tipo, status, texto, extra}'
echo "--- 4. entrega de outro aluno pela rota direto"
av $A "{\"entregaId\":\"$EO\",\"motivo\":\"nao_sou_eu\"}"
echo "biblioteca adversario: $(bib $IO $O)"
echo "--- 5. dois envios seguidos"
av $A "{\"entregaId\":\"$E2\",\"motivo\":\"edicao_ruim\"}" | jq -r '.id' ; av $A "{\"entregaId\":\"$E2\",\"motivo\":\"outro\",\"texto\":\"x\"}" | grep -o 'HTTP[0-9]*'
echo "chamados abertos de E2: $(j "$B/api/service/chamados?tipo=problema_na_luta" -H "x-service-token: $TK" | jq --arg e "$E2" '[.[] | select(.extra.entregaId==$e)] | length')"
echo "--- 6. PATCH do Mac e o aluno vê"
C1=$(echo "$CH" | jq -r --arg e "$E1" '.[] | select(.extra.entregaId==$e) | .id')
j -X PATCH $B/api/service/chamados/$C1 -H "x-service-token: $TK" -d '{"status":"em_analise"}' | jq -c '{status}'
j -X PATCH $B/api/service/chamados/$C1 -H "x-service-token: $TK" -d '{"status":"recusado","resposta":"Conferimos e a luta é sua. O vídeo voltou para a sua biblioteca."}' | jq -c '{status,resposta}'
j -X PATCH $B/api/service/chamados/$C1 -H "x-service-token: $TK" -d '{"status":"recusado","resposta":"Conferimos e a luta é sua. O vídeo voltou para a sua biblioteca."}' -o /dev/null -w 'repetido HTTP%{http_code}\n'
j -X PATCH $B/api/service/chamados/$C1 -H "x-service-token: $TK" -d '{"status":"vendo"}' -w ' HTTP%{http_code}\n'
echo "aluno vê: $(j $B/api/chamados/meus -H "authorization: Bearer $A" | jq -c --arg c "$C1" '.[] | select(.id==$c) | {status,resposta}')"
echo "--- 7. devolver a entrega"
j -X PATCH $B/api/service/entregas/$E1 -H "x-service-token: $TK" -d '{"expirar":false}' | jq -c .
echo "biblioteca aluno: $(bib $IA $A)"
j -X PATCH $B/api/service/entregas/$E1 -H "x-service-token: $TK" -d '{"expirar":true}' | jq -c '{retirada}'
j -X PATCH $B/api/service/entregas/$E1 -H "x-service-token: $TK" -d '{"retirada":false}' | jq -c '{retirada}'
echo "sem token: $(j -X PATCH $B/api/service/chamados/$C1 -d '{"status":"resolvido"}' -o /dev/null -w '%{http_code}')"
echo "ALUNO_TOKEN=$A"
