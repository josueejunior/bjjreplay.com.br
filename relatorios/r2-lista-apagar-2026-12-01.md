# R2 bjj-campeonato — lista EXATA do que sai (aguarda ok do Josué)
Medido 01/12/2026 ~21h (listagem ao vivo). Nada foi apagado.

## Sai (apenas o prefixo `interno-2026-09/`)
- 150 objetos, 43,06 GB, 37 pastas (36 UUID + `_teste-integracao/`), todos .mp4
- 77 full = 36,48 GB; 73 lite = 6,58 GB (1 arquivo em `_teste-integracao/`)
- Datas: 04/09 (1), 14/09 (2), 22/09 (120), 23–27/09 (24), 01/10 (2), 18/11 (1)
- Chaves, tamanhos e datas: relatorios/r2-lista-apagar-2026-12-01.tsv

## Fica
- `lucas-cofre/` 1.724 arquivos (15,6 + 19,8 GB), `bjj-replay/` 23 arquivos (~1,3 GB, cresce), `academia/` 2 arquivos (0,25 GB)

## Riscos medidos no banco (campeonato.db, bjjserver)
- 142 linhas de `video_assets` apontam para chaves de interno-2026-09/; ficam com link morto.
- 36 pedidos PAGAMENTO_CONFIRMADO (8 cancelados) do evento: o atleta que comprou perde o download/vídeo na biblioteca.
- 22 objetos do R2 sem linha no banco; 14 linhas do banco já sem objeto no R2.
- Sem versionamento nem cópia: irrecuperável. Lucas: 'vamos perder tudo, já deixamos mais do que foi vendido' (20:05).

## Como apagar (só após ok do Josué)
- A: regra expira-90-dias já cobre; só 1 arquivo vence em ~03/12, a maioria (120+) em ~20-21/12, o último ~16/02.
- B: apagar agora por prefixo (classe C), backup do banco antes; depois marcar/retirar os video_assets e avisar quem comprou.

## ATUALIZAÇÃO 01/12 ~21h30 (gerente)
- Regra de 90 dias REMOVIDA do bucket (era a única; JSON antigo em scripts/lifecycle-antes-remocao-20261201.json). Nada expira mais, nem pela regra, até o Josué escolher.
- Critério de "venda": o dono do vídeo tem pedido PAGAMENTO_CONFIRMADO do mesmo evento (lite conta junto com o full).
- **Saída C (apagar só o sem venda):** 7 arquivos, 0,86 GB — 6 de 4 vídeos sem pedido pago (0,74 GB, full+lite) + 1 arquivo sem linha no banco (0,12 GB, `aula-20261116-1500-r9-brito.mp4` — parece aula de 16/11, CONFERIR antes). Chaves: relatorios/r2-saida-C-sem-venda-2026-12-01.tsv
- Ficariam: 143 arquivos, 42,21 GB (138 vídeos de quem pagou, full+lite). Ou seja, C quase não libera espaço.
