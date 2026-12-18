import { test } from 'node:test';
import assert from 'node:assert/strict';
import { erroJanelaLuta } from '../src/lib/janela-busca-luta.js';

const HOJE = '2026-12-18';

test('aceita hoje e o último dia da janela', () => {
  assert.equal(erroJanelaLuta('2026-12-18', HOJE, 2), null);
  assert.equal(erroJanelaLuta('2026-12-16', HOJE, 2), null);
});

test('recusa um dia além da janela', () => {
  assert.equal(erroJanelaLuta('2026-12-15', HOJE, 2), 'Só dá para pedir a busca de lutas dos últimos 2 dias');
});

test('recusa data no futuro', () => {
  assert.equal(erroJanelaLuta('2026-12-19', HOJE, 2), 'A data da luta não pode ser no futuro');
});

test('atravessa a virada do mês', () => {
  assert.equal(erroJanelaLuta('2026-11-30', '2026-12-02', 2), null);
  assert.equal(erroJanelaLuta('2026-11-29', '2026-12-02', 2), 'Só dá para pedir a busca de lutas dos últimos 2 dias');
});

test('recusa data que não existe no calendário', () => {
  assert.equal(erroJanelaLuta('2026-12-99', HOJE, 2), 'Data da luta inválida');
});
