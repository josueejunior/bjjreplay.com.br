# lucas-portela (BJJ Replay) — onde parei (02/12/2026 ~11h50, renovação de contexto)

## ATUALIZAÇÃO 12h50: P1201-1 PRONTA E NO AR (https://academia-bjjreplay.vercel.app, noindex). Commits ate 9f7e553+ (academia-bjjreplay). Astra 90 NO_NIVEL, Neon 84 (ABAIXO, só material do Lucas faltaria), líder técnico APROVADO 12:41 (LIDER_PROJETO=<pasta academia> para registrar a pasta certa na Guarda). .vercelignore criado: revisao/ e previa/ estavam públicos, agora 404.
- NÃO mandei ao Lucas: Josué assumiu a conversa até 14:09 (asteron assumiu). Entrega = Josué decide/ envia; prints em academia-bjjreplay/revisao/e-*.png. Pendências a perguntar ao Lucas (não inventar): e-mail obrigatório no form? filtro R$ 45 mil como pergunta 1 (briefing 01/12)? vídeo/print real do app, foto do kit, CNPJ, FAQ comercial, % academia 40%→25%.
- Lição Guarda: a esteira grava o APROVADO na pasta do projeto registrado do cliente (~/bjjreplay.com.br); para publicar de outra pasta use LIDER_PROJETO=<pasta>.

## EM ANDAMENTO: P1201-1 página das academias com a CARA da Allugator (pedido NOVO do Lucas 11:18)
- Lucas 11:18: "achei muito estranho, queria muito mais com a cara daquele exemplo (franquias.allugator.com), o formulário deve abrir
  pergunta a pergunta, não de uma vez. Mais redondo com interações. Fundo branco também." Josué respondeu 11:22 ("já coloquei os agentes
  para refazer"), Lucas "Beleza" 11:24 → NÃO mandar confirmação. Próxima msg ao Lucas = a nova versão pronta (com print).
- Josué (esta sessão): "pede a esses avaliadores ir comparando se bate" + "se está bom/parecido e responde o Lucas" (já respondido por ele).
- Código: ~/dev/clientes/lucas-portela/academia-bjjreplay/index.html (estático). Prévia https://academia-bjjreplay.vercel.app ainda é a de 01/12
  (NÃO redeployei). Commits: 3b88e6f (rodada 1), f73edb2 (rodada 2, pushado: simulador→form/WhatsApp, prazo ceil=26 meses "antes de custos",
  "Continuar no WhatsApp" honesto, menu mobile+skip link, a11y form, 89/67% como "pesquisa com 70 alunos", "Ilustração" no lugar de "Tela do app").
- AGORA: livekit-neon (PODE EDITAR só index.html, sem commit) refazendo o VISUAL no padrão Allugator, rodando em 2º plano (passou de 600 s;
  saída em /tmp/claude-1000/-home-josue-dev-clientes-lucas-portela-bjjreplay/ddfb1ff0-381c-4bfe-bfe5-07f3a0f38b8e/tasks/b35go5ufd.output).
  Especificação passada: fundo #FAFAFA/cards #FFF borda #E4E7EC/seções cinza claro; marca BJJ (vermelho #DC2626 CTA, marinho #1E3A8A só em
  1-2 seções); Plus Jakarta Sans; container 1240; raio 16/10; FORM 1 pergunta por tela (barra de progresso, "Pergunta X de N", avança sozinho
  320 ms no rádio, fade ±16px 450 ms, Voltar/Continuar, Enter); header fixo que ganha fundo após 24px; reveal ao rolar; contadores; como
  funciona em abas com progresso; diferenciais expansíveis; FAQ details animado; prefers-reduced-motion. Sem inventar dado.
- PRÓXIMO: (1) quando o Neon terminar: `git diff --stat`, extrair JS e `node --check` (script python: re.findall <script> → scratchpad/x.js);
  (2) prints com chromium --headless --virtual-time-budget=3000 (PC 1366 e celular 390) em academia-bjjreplay/revisao/nossa-r3-*.png e
  OLHAR eu mesmo (fundo branco? form passo a passo?); (3) commit; (4) rodada 3: livekit-astra + livekit-neon em paralelo, SÓ LEITURA,
  comparando seção a seção com revisao/allugator-original.html → tabela bate/não bate/falta dado do Lucas + nota + NO_NIVEL/ABAIXO;
  (5) Neon aplica, eu confiro, repetir até os DOIS NO_NIVEL; (6) líder/revisar + `entregar lucas-portela`, redeploy Vercel, msg ao Lucas com print.
- Notas rodada 2 (antes do pedido de fundo branco): Astra 72 ABAIXO, Neon 58 ABAIXO. Neon: só código chega ~70-74; NO_NIVEL exige material do Lucas.
- Astra liberado nesta tarefa por pedido NOMINAL do Josué (só aqui).
- Referência: revisao/allugator-original.html (1 MB, curl de franquias.allugator.com; seções hero, conheca, demanda, quem-assina,
  como-funciona, mdm, rede, parques, diferenciais, form, allu, imprensa, faq). Versão sem imagens: scratchpad/allu-sem-img.html.
  Detalhe: o form RENDERIZADO deles hoje é tudo de uma vez; o modo passo a passo (.tf-step) existe no JS/CSS deles (l.698-709, 4135-4158).
  revisao/ é gitignored; também allugator.txt, allugator-*.png, nossa-r1-*.png. Não copiar nada para a raiz do site.
- Dependem do Lucas (listar ao entregar, não inventar): vídeo/frame real de luta + print real do app, foto do kit no tatame, quem está por
  trás, razão social/CNPJ, FAQ comercial (prazo instalação, parcelamento, contrato, garantia, repasse, imagem de menores), origem da pesquisa
  de 70 alunos, destino real do form (hoje só WhatsApp), % academia definitivo (40%→25%?), logo+faixa, subdomínio.

## ZAP / TRAVA
- Lease: sessão `tmux:p:bjj`. A trava lucas-portela fica com atendimento:lucas-portela e renova a cada ~5 min (não consegui pegar 11:28).
  Antes de enviar: conferir `zap log lucas-portela` e o ~/contexto-clientes/lucas-portela/2026-12-02.md (Josué fala direto hoje: ads FB/IG).
- `zap enviar` lê o texto do STDIN: `echo "txt" | zap enviar lucas-portela --seco`.
- Última msg nossa no zap: 10:53 (correção da construtora). Assumido pelo Josué até 14:09 (asteron assumiu).

## FEITO HOJE 02/12
- P1201-2 NO-AR: R2 bjj-campeonato 149 .mp4 de interno-2026-09/ apagados (~43 GB), Lucas avisado 10:51. Banco não mexido: 142 video_assets
  / 36 pedidos pagos apontam p/ chaves mortas → decisão do Josué/gerente.
- Construtora: recusou (R$ 3.400 + R$ 195/mês); demo removida da Vercel a pedido dele (410 conferido); demo-construtora.vercel.app é de outra conta.

## PEDIDOS / PENDÊNCIAS
- P1201-1 fazendo (acima). P1125-2 construtora recusou (demo Acervo 04/12 16h segue). P1127-3 prévia Sanny enviada, aguardando.
- P1114-1 aguardando Josué (chave só-escrita lucas-cofre). P1028-1 aguardando Josué (contrato 4 anos + aditivo; fio jurídico pessoal dele).
- P1130-1 VSL: aguardando áudio ~2 min + autorização de voz + vídeo do rosto do Lucas.
- Jobs agendados: 03/12 09h conferir regra R2, 04/12 09h lifecycle vazio.

## PROMETIDO
- Ao Lucas: nova versão da página (sem hora). Ao Josué: página aprovada por Astra+Neon comparando com a Allugator antes de ir ao Lucas.

## ONDE ESTÁ
- R2: relatorios/r2-lista-apagar-2026-12-01.md/.tsv; scripts/conferir-r2-lifecycle.sh.
- Conversa: ~/contexto-clientes/lucas-portela/<dia>.md; `zap log lucas-portela`; regras ~/atendimento/atendimento-lucas-portela/REGRAS.md.
- Histórico anterior: git log deste arquivo (098f3f8 e anteriores).
