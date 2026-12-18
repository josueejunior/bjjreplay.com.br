import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chamadoParaServico } from '../src/lib/chamado-servico.js';

const base = { id: 'c1', texto: 'x', status: 'recebido', temPrint: true };

test('chamado de luta traz o atletaId de quem pediu', () => {
  assert.equal(chamadoParaServico({ ...base, tipo: 'luta_nao_encontrada' }, 'u1').atletaId, 'u1');
  assert.equal(chamadoParaServico({ ...base, tipo: 'problema_luta' }, 'u1').atletaId, 'u1');
});

test('chamado de erro do site não expõe o aluno', () => {
  assert.equal(chamadoParaServico({ ...base, tipo: 'erro' }, 'u1').atletaId, null);
});

test('tipo novo fica sem aluno até entrar na lista', () => {
  assert.equal(chamadoParaServico({ ...base, tipo: 'outro_tipo' }, 'u1').atletaId, null);
});

test('não devolve o print', () => {
  assert.equal('temPrint' in chamadoParaServico({ ...base, tipo: 'erro' }, 'u1'), false);
});
