#!/bin/bash
# Confere o lifecycle do bjj-campeonato e quanto resta em cada prefixo (só leitura).
eval "$(ssh bjjserver 'grep -h "^R2_" /opt/bjj-replay/campeonato/.env' | sed 's/^/export /')"
export AWS_ACCESS_KEY_ID=$R2_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY=$R2_SECRET_ACCESS_KEY AWS_DEFAULT_REGION=auto
A="aws --endpoint-url $R2_ENDPOINT s3api"
$A get-bucket-lifecycle-configuration --bucket $R2_BUCKET | jq -c '.Rules[]|{ID,Filter,Expiration}'
for p in interno-2026-09/ lucas-cofre/ bjj-replay/ academia/; do
  echo "$p: $($A list-objects-v2 --bucket $R2_BUCKET --prefix $p --query '[length(Contents||`[]`), sum(Contents[].Size)||`0`]' --output text) (arquivos, bytes)"
done
$A list-objects-v2 --bucket $R2_BUCKET --prefix interno-2026-09/ --query 'Contents[].LastModified' --output text | tr '\t' '\n' | sort | sed -n '1p'
