import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTATO, WHATSAPP_ACADEMIA } from '../lib/landing/contato.ts';
import { perguntasDoFaq } from '../lib/landing/faq.ts';
import { PILOTO } from '../lib/landing/piloto.ts';

test('WhatsApp da academia leva o número de vendas e a mensagem do dono codificada', () => {
  const url = new URL(WHATSAPP_ACADEMIA);
  assert.equal(`${url.origin}${url.pathname}`, CONTATO.whatsapp);
  assert.equal(url.searchParams.get('text'), 'Olá! Sou dono de academia e quero conhecer o BJJ Replay.');
  assert.match(WHATSAPP_ACADEMIA, /text=Ol%C3%A1!%20Sou%20dono/);
});

test('no beta o FAQ começa pelo beta gratuito e não fala de plano, preço nem cancelamento', () => {
  const faqs = perguntasDoFaq(true);
  assert.deepEqual(faqs.map((f) => f.id), ['beta', 'vendendo', 'celular', 'campeonato', 'privacidade']);
  const texto = faqs.map((f) => `${f.question} ${f.answer}`).join(' ');
  assert.doesNotMatch(texto, /Premium|Black|4K|\bHD\b|cancel|R\$/i);
});

test('fora do beta o FAQ traz todas as perguntas, sem a do beta', () => {
  const ids = perguntasDoFaq(false).map((f) => f.id);
  assert.equal(ids.length, 7);
  assert.ok(!ids.includes('beta'));
  assert.equal(new Set(ids).size, ids.length);
});

test('a resposta "Já está vendendo?" usa a academia e o prazo do piloto', () => {
  const vendendo = perguntasDoFaq(true).find((f) => f.id === 'vendendo');
  assert.equal(
    vendendo.answer,
    `Ainda não. Estamos em piloto na ${PILOTO.academia} até ${PILOTO.fimBeta}, validando com atletas reais. Donos de academia podem entrar na lista das próximas vagas de parceiro.`
  );
  assert.ok(vendendo.answer.includes('Alliance Parnaíba até 31/12/2026'));
});
