import { test } from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import { definirRetirada } from '../src/lib/retirada-entrega.js';

function banco() {
  const db = new Database(':memory:');
  db.exec(`CREATE TABLE biblioteca_lutas (id_luta INTEGER PRIMARY KEY, aluno_id TEXT, retirada_em TEXT, retirada_motivo TEXT, retirada_por TEXT);
           INSERT INTO biblioteca_lutas (id_luta, aluno_id) VALUES (7, 'a1');`);
  return db;
}
const T1 = new Date('2026-12-18T19:00:00Z');
const T2 = new Date('2026-12-18T20:00:00Z');

test('retirar marca motivo, data e autor', () => {
  const r = definirRetirada(banco(), 7, { retirada: true, motivo: 'dupla de outra pessoa', por: 'servico:mac', agora: T1 });
  assert.deepEqual(r, { id: 7, retirada: true, motivo: 'dupla de outra pessoa', retiradaEm: T1.toISOString(), retiradaPor: 'servico:mac' });
});

test('retirar de novo não muda nada', () => {
  const db = banco();
  definirRetirada(db, 7, { retirada: true, motivo: 'primeiro', por: 'servico:mac', agora: T1 });
  const r = definirRetirada(db, 7, { retirada: true, motivo: 'segundo', por: 'admin:x', agora: T2 });
  assert.equal(r?.motivo, 'primeiro');
  assert.equal(r?.retiradaEm, T1.toISOString());
});

test('restaurar limpa a retirada, e restaurar de novo segue 200', () => {
  const db = banco();
  definirRetirada(db, 7, { retirada: true, motivo: 'errada', por: 'servico:mac', agora: T1 });
  assert.equal(definirRetirada(db, 7, { retirada: false, por: 'admin:x' })?.retirada, false);
  assert.deepEqual(definirRetirada(db, 7, { retirada: false, por: 'admin:x' }), { id: 7, retirada: false, motivo: null, retiradaEm: null, retiradaPor: null });
});

test('id inexistente devolve null', () => {
  assert.equal(definirRetirada(banco(), 99, { retirada: true, motivo: 'x x x', por: 'servico:mac' }), null);
});

import { autorRetirada, listarEntregasAdmin, retiradaSchema } from '../src/lib/retirada-entrega.js';

test('retirar exige motivo; restaurar não', () => {
  assert.equal(retiradaSchema.safeParse({ retirada: true }).success, false);
  assert.equal(retiradaSchema.safeParse({ retirada: true, motivo: 'ok' }).success, false);
  assert.equal(retiradaSchema.safeParse({ retirada: true, motivo: 'dupla errada' }).success, true);
  assert.equal(retiradaSchema.safeParse({ retirada: false }).success, true);
});

test('autor sem identidade falha', () => {
  assert.equal(autorRetirada('servico', 'mac-mini'), 'servico:mac-mini');
  assert.throws(() => autorRetirada('admin', undefined));
});

test('admin separa no ar e retiradas, com busca', () => {
  const db = banco();
  db.exec(`CREATE TABLE users (id TEXT, name TEXT);
           INSERT INTO users VALUES ('a1', 'Ana Souza');
           ALTER TABLE biblioteca_lutas ADD COLUMN data TEXT; ALTER TABLE biblioteca_lutas ADD COLUMN queued_at TEXT;
           ALTER TABLE biblioteca_lutas ADD COLUMN match_label TEXT; ALTER TABLE biblioteca_lutas ADD COLUMN mat TEXT;
           ALTER TABLE biblioteca_lutas ADD COLUMN event_name TEXT; ALTER TABLE biblioteca_lutas ADD COLUMN versao INTEGER;
           INSERT INTO biblioteca_lutas (id_luta, aluno_id, data, queued_at, match_label) VALUES (8, 'a1', '2026-12-18', '2026-12-18T10:00:00Z', 'L02');`);
  definirRetirada(db, 7, { retirada: true, motivo: 'errada', por: 'admin:x', agora: T1 });
  assert.deepEqual(listarEntregasAdmin(db, { retiradas: false }).map((e) => e.id), [8]);
  assert.deepEqual(listarEntregasAdmin(db, { retiradas: true }).map((e) => e.id), [7]);
  assert.deepEqual(listarEntregasAdmin(db, { retiradas: false, busca: 'Ana' }).map((e) => e.id), [8]);
  assert.deepEqual(listarEntregasAdmin(db, { retiradas: false, busca: 'Bruno' }), []);
});
