#!/bin/bash
# 02/12 18:00 (ordem do gerente): sem confirmação ESCRITA do Lucas (arquivo-flag), tira
# interno-2026-09/ da expira-90-dias. Reversível: o lifecycle atual é salvo antes.
D=$(dirname "$(readlink -f "$0")")
FLAG=$D/lucas-confirmou-apagar-lutas.flag
if [ -e "$FLAG" ]; then echo "confirmado por escrito ($(cat "$FLAG")): regra mantida"; exit 0; fi
eval "$(ssh bjjserver 'grep -h "^R2_" /opt/bjj-replay/campeonato/.env' | sed 's/^/export /')"
export AWS_ACCESS_KEY_ID=$R2_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY=$R2_SECRET_ACCESS_KEY AWS_DEFAULT_REGION=auto
A="aws --endpoint-url $R2_ENDPOINT s3api"
$A get-bucket-lifecycle-configuration --bucket $R2_BUCKET > "$D/lifecycle-antes-protecao-$(date +%Y%m%d-%H%M).json" || exit 1
# a única regra é a do interno-2026-09/: sem ela, nada expira (e nada no bucket é apagado)
$A delete-bucket-lifecycle --bucket $R2_BUCKET && echo "PROTEGIDO: lifecycle removido; interno-2026-09/ não expira mais"
$A get-bucket-lifecycle-configuration --bucket $R2_BUCKET 2>&1 | head -3
