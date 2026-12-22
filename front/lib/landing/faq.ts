import { PILOTO } from './piloto.ts';

export type FaqId = 'free' | 'vendendo' | 'celular' | 'campeonato' | 'planos' | 'cancelar' | 'privacidade' | 'beta';
export type FaqItem = { id: FaqId; question: string; answer: string };

const TODAS: FaqItem[] = [
  {
    id: 'free',
    question: 'O plano Free é grátis para sempre?',
    answer:
      'Sim. Com o plano Free você acessa 3 vídeos por semana, estatísticas básicas e badges iniciais — sem cartão de crédito. Faça upgrade só quando quiser mais.',
  },
  {
    id: 'vendendo',
    question: 'Já está vendendo?',
    answer: `Ainda não. Estamos em piloto na ${PILOTO.academia} até ${PILOTO.fimBeta}, validando com atletas reais. Donos de academia podem entrar na lista das próximas vagas de parceiro.`,
  },
  {
    id: 'celular',
    question: 'Posso assistir aos vídeos no celular?',
    answer:
      'Sim. A plataforma funciona em qualquer tela e a sua luta chega em 720p, pronta para assistir e compartilhar.',
  },
  {
    id: 'campeonato',
    question: 'O BJJ Replay funciona em qualquer campeonato?',
    answer:
      'Integramos com federações parceiras via boxes nos eventos. A box reconhece atletas cadastrados e entrega o replay automaticamente na biblioteca.',
  },
  {
    id: 'planos',
    question: 'Qual a diferença entre Premium e Black?',
    answer:
      'Premium: vídeos ilimitados, HD e estatísticas avançadas. Black: tudo isso + 4K, análise com IA, acesso antecipado e suporte prioritário.',
  },
  {
    id: 'cancelar',
    question: 'Posso cancelar quando quiser?',
    answer:
      'Sim, sem multa. Cancelamento em 2 cliques e você mantém o acesso até o fim do período pago.',
  },
  {
    id: 'privacidade',
    question: 'Como funciona a privacidade?',
    answer:
      'O reconhecimento facial usa a selfie de cadastro, com consentimento do atleta, e os dados de rosto ficam no equipamento da academia. Menores de idade não entram no reconhecimento.',
  },
];

const BETA: FaqItem = {
  id: 'beta',
  question: 'O beta é gratuito mesmo?',
  answer:
    'Sim. Durante o beta na academia você recebe as suas lutas sem pagar nada. As lutas entregues no beta continuam suas depois que ele acabar.',
};

/** No beta gratuito não se fala de plano, preço nem cancelamento (pedido do Lucas, 12/12/2026). */
const IDS_NO_BETA: FaqId[] = ['vendendo', 'celular', 'campeonato', 'privacidade'];

export function perguntasDoFaq(betaGratuito: boolean): FaqItem[] {
  if (!betaGratuito) return TODAS;
  return [BETA, ...TODAS.filter((f) => IDS_NO_BETA.includes(f.id))];
}
