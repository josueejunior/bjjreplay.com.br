# lucas-portela (BJJ Replay) — onde parei (02/12/2026 ~13h, renovação de contexto)

## ESTADO: P1201-1 página das academias PRONTA E NO AR (pedido no estado `previa`)
- URL: https://academia-bjjreplay.vercel.app (noindex). Código: ~/dev/clientes/lucas-portela/academia-bjjreplay/index.html (estático, git, pushado).
- Pedido do Lucas 11:18: "cara da franquias.allugator.com, form pergunta a pergunta, mais redondo com interações, fundo branco".
- Feito (commits 63bf7d7, 9f7e553, .vercelignore, opções à esquerda): visual claro, Plus Jakarta Sans, form 11 passos (barra, avanço
  automático 320 ms, atalhos A/B/C, Voltar/Enter), header que ganha fundo, reveal em cascata, contadores 89/67%, passos com progresso
  e anterior/próximo, diferenciais expansíveis, FAQ 2 colunas, nav ativa, simulador em fundo claro, "Preparar mensagem" (WhatsApp final).
- Notas: Astra 90 NO_NIVEL; Neon 84 ABAIXO (só material do Lucas faltaria). Líder técnico APROVADO 12:41 (relatorios/lucas-portela-2026-12-02-124107-672837.md).
- Publicar de novo exige esteira: `cd academia-bjjreplay && LIDER_PROJETO=/home/josue/dev/clientes/lucas-portela/academia-bjjreplay entregar lucas-portela --prints revisao/e-*.png --nota "..."`
  (sem LIDER_PROJETO o APROVADO vai para ~/bjjreplay.com.br e a Guarda barra o deploy). Depois `vercel deploy --prod --yes`.
- `.vercelignore` (revisao, previa, .git): revisao/ e previa/ estavam públicos, agora 404. Prints finais: revisao/e-*.png (gitignored).
  Screenshots: chromium --headless --force-prefers-reduced-motion --virtual-time-budget=5000 (sem o flag, transições aparecem pela metade).

## NÃO ENVIADO AO LUCAS (de propósito)
- Josué assumiu a conversa até 14:09 (`asteron assumir`). Eu NÃO falo com o Lucas enquanto isso. Se o Josué mandar enviar (ou soltar a
  conversa): lease `asteron-ops lock acquire lucas-portela <sessao>`, `echo "txt" | zap enviar lucas-portela --seco`, conferir `zap log` e
  enviadas.log antes (última msg nossa: 10:53). Msg curta: página nova no ar + link + prints; sem falar de valor; "eu" (sou o Josué para o cliente).
- Livro: P1201-1 = previa; cliente="Página nova no ar para você ver..."; falta = prévia vista + material do Lucas.

## PENDÊNCIAS / DECISÕES
- Perguntar ao Lucas/Josué (não inventar): e-mail obrigatório no form? filtro R$ 45 mil como pergunta 1 (briefing 01/12; hoje é a 5)?
  vídeo/print real do app, foto do kit no tatame, razão social/CNPJ, FAQ comercial (prazo, parcelamento, contrato, garantia, repasse, menores),
  origem da pesquisa de 70 alunos, destino real do form (hoje só WhatsApp, sem backend), % academia (40%→25%?), logo+faixa, subdomínio.
- Decisões minhas: form de 1 coluna centralizado (não 2 colunas); investimento em fundo claro (só card destaque marinho); faixa "101 a 200".
- Neon deu timeout 2x (600 s por chamada) em reescrita grande: tarefa grande vai em partes ou eu mesmo faço; avaliação só leitura funciona (curta).
- P2 NO-AR: R2 bjj-campeonato 149 .mp4 de interno-2026-09/ apagados (~43 GB), Lucas avisado 10:51. Banco não mexido: 142 video_assets /
  36 pedidos pagos apontam p/ chaves mortas → decisão do Josué/gerente. Jobs agendados: 03/12 09h conferir regra R2, 04/12 09h lifecycle vazio.
- P1125-2 construtora recusou (demo removida da Vercel; demo Acervo 04/12 16h segue no livro). Ads FB/IG: Josué toca direto.
- P1127-3 prévia Sanny enviada, aguardando Lucas. P1127-1/-2 aguardando Lucas. P1130-1 VSL: aguardando áudio ~2 min + autorização de voz + vídeo do rosto.
- P1114-1 e P1028-1 pausados aguardando o Josué (chave só-escrita lucas-cofre; contrato 4 anos + aditivo, fio jurídico dele).

## ONDE ESTÁ
- Referência: academia-bjjreplay/revisao/allugator-original.html (gitignored). Relatórios R2: bjjreplay/relatorios/r2-lista-apagar-2026-12-01.*; scripts/conferir-r2-lifecycle.sh.
- Conversa: ~/contexto-clientes/lucas-portela/<dia>.md; `zap log lucas-portela`; regras ~/atendimento/atendimento-lucas-portela/REGRAS.md; `pedidos lucas-portela`.
- Histórico anterior: git log deste arquivo.
