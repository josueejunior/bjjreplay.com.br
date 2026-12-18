#!/usr/bin/env node
/**
 * Testes do script disparar-avisos-entrega.mjs (P1216-2):
 * - Janela de 10 min após upload (aguarda se < 10 min, dispara se >= 10 min agrupando lutas)
 * - Limite de 1 e-mail/atleta/dia no fuso America/Sao_Paulo (inclusive virada 22h BRT = 01h UTC)
 * - Modo --valendo (com AVISO_MOCK_TRANSPORT=1) grava aviso_enviado_em e bloqueia 2º disparo no dia
 * - Lock exclusivo impede concorrência
 * - queued_at inválido é ignorado com log de erro (nunca dispara imediato)
 * - Variáveis de ambiente inválidas abortam com erro explícito
 */
import Database from "better-sqlite3";
import { execFileSync } from "node:child_process";
import { unlinkSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "disparar-avisos-entrega.mjs");
const dbPath = "/tmp/test-avisos-10min-suite.db";
const lockPath = `${dbPath}.avisos.lock`;

function limpar() {
  for (const p of [dbPath, lockPath]) {
    if (existsSync(p)) unlinkSync(p);
  }
}

function criarBanco() {
  limpar();
  const db = new Database(dbPath);
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT, email TEXT);
    CREATE TABLE biblioteca_lutas (
      id_luta INTEGER PRIMARY KEY, aluno_id TEXT, status TEXT, data TEXT,
      queued_at TEXT, match_label TEXT, mat TEXT, duracao_s INTEGER, aviso_enviado_em TEXT
    );
  `);
  const insU = db.prepare("INSERT INTO users VALUES (?, ?, ?)");
  insU.run("u1", "Atleta Recente", "u1@ex.com");
  insU.run("u2", "Atleta Pronto", "u2@ex.com");
  insU.run("u3", "Atleta JaRecebeuHoje", "u3@ex.com");
  insU.run("u4", "Atleta RecebeuOntem", "u4@ex.com");
  insU.run("u5", "Atleta DataInvalida", "u5@ex.com");

  const insL = db.prepare("INSERT INTO biblioteca_lutas VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  // u1 subiu há 5 min -> aguarda
  insL.run(1, "u1", "ENTREGUE", "2026-12-16", "2026-12-16T17:05:00.000Z", "aula-r1", "1", 300, null);
  // u2 subiu há 11 min e há 2 min -> dispara agrupando [2, 3]
  insL.run(2, "u2", "ENTREGUE", "2026-12-16", "2026-12-16 16:59:00", "aula-r1", "1", 300, null);
  insL.run(3, "u2", "ENTREGUE", "2026-12-16", "2026-12-16T17:08:00.000Z", "aula-r2", "1", 300, null);
  // u3 já recebeu hoje (10h BRT) e subiu outra há 20 min -> bloqueado pelo teto 1/dia
  insL.run(4, "u3", "ENTREGUE", "2026-12-16", "2026-12-16T12:40:00.000Z", "aula-r1", "1", 300, "2026-12-16T13:00:00.000Z");
  insL.run(5, "u3", "ENTREGUE", "2026-12-16", "2026-12-16T16:50:00.000Z", "aula-r2", "1", 300, null);
  // u4 recebeu ontem 22h BRT (01:00Z do dia 16 UTC, mas dia 15 BRT) e subiu hoje há 15 min -> dispara
  insL.run(6, "u4", "ENTREGUE", "2026-12-15", "2026-12-15T23:00:00.000Z", "aula-r1", "1", 300, "2026-12-16T01:00:00.000Z");
  insL.run(7, "u4", "ENTREGUE", "2026-12-16", "2026-12-16T16:55:00.000Z", "aula-r2", "1", 300, null);
  // u5 tem queued_at inválido -> ignorado com erro, nunca dispara
  insL.run(8, "u5", "ENTREGUE", "2026-12-16", "data-invalida", "aula-r1", "1", 300, null);
  // u6 teve a luta retirada do ar (P1218-4) -> nunca avisa
  db.exec("ALTER TABLE biblioteca_lutas ADD COLUMN retirada_em TEXT");
  insU.run("u6", "Atleta Retirada", "u6@ex.com");
  db.prepare("INSERT INTO biblioteca_lutas (id_luta, aluno_id, status, data, queued_at, match_label, mat, duracao_s, retirada_em) VALUES (10, 'u6', 'ENTREGUE', '2026-12-16', '2026-12-16T16:55:00.000Z', 'aula-r1', '1', 300, '2026-12-16T17:00:00.000Z')").run();
  db.close();
}

function rodar(args = [], extraEnv = {}) {
  return execFileSync("node", [SCRIPT, ...args], {
    env: {
      ...process.env,
      VOLT_DB_PATH: dbPath,
      AVISO_LOCK_PATH: lockPath,
      AVISO_AGORA_ISO: "2026-12-16T17:10:00.000Z",
      AVISO_MOCK_TRANSPORT: "1",
      ...extraEnv,
    },
    encoding: "utf8",
  });
}

try {
  // 1. Ensaio: janela de 10 min, agrupamento, limite 1/dia BRT, parse SQLite UTC e data inválida
  criarBanco();
  const out1 = rodar();
  assert.match(out1, /prontos: 2, aguardando janela: 1/);
  assert.match(out1, /Atleta Pronto <u2@ex\.com>: 2 luta\(s\) \[2, 3\]/);
  assert.match(out1, /Atleta RecebeuOntem <u4@ex\.com>: 1 luta\(s\) \[7\]/);
  assert.doesNotMatch(out1, /u1@ex\.com/);
  assert.doesNotMatch(out1, /u3@ex\.com/);
  assert.doesNotMatch(out1, /u5@ex\.com/);
  assert.doesNotMatch(out1, /u6@ex\.com/);

  // 2. Modo --valendo grava aviso_enviado_em e bloqueia 2ª luta no mesmo dia
  const out2 = rodar(["--valendo"]);
  assert.match(out2, /-> ENVIADO \(2026-12-16T17:10:00\.000Z\)/);
  const db = new Database(dbPath);
  const envU2 = db.prepare("SELECT aviso_enviado_em FROM biblioteca_lutas WHERE id_luta IN (2, 3)").all();
  assert.equal(envU2.every((r) => r.aviso_enviado_em === "2026-12-16T17:10:00.000Z"), true);
  // Nova luta do u2 mais tarde no mesmo dia NÃO deve gerar 2º e-mail e, em --valendo, vira LIMITE_DIARIO
  db.prepare("INSERT INTO biblioteca_lutas VALUES (9, 'u2', 'ENTREGUE', '2026-12-16', '2026-12-16T18:00:00.000Z', 'aula-r3', '1', 300, NULL, NULL)").run();
  db.close();
  const out3 = rodar(["--valendo"], { AVISO_AGORA_ISO: "2026-12-16T18:15:00.000Z" });
  assert.doesNotMatch(out3, /u2@ex\.com/);
  // Já u1 (que antes tinha 5 min) agora tem 70 min e DEVE disparar
  assert.match(out3, /Atleta Recente <u1@ex\.com>: 1 luta\(s\) \[1\]/);

  // Na virada da meia-noite (00:02 BRT = 03:02Z do dia 17), a luta 9 (LIMITE_DIARIO) NÃO dispara de madrugada
  const outMadrugada = rodar([], { AVISO_AGORA_ISO: "2026-12-17T03:02:00.000Z" });
  assert.doesNotMatch(outMadrugada, /u2@ex\.com/);
  assert.match(outMadrugada, /prontos: 0, aguardando janela: 0/);

  // 3. Lock exclusivo: PID vivo bloqueia; PID morto (órfão) é limpo automaticamente
  writeFileSync(lockPath, `${process.pid}\n`);
  const outLockVivo = rodar(["--valendo"]);
  assert.match(outLockVivo, /Outro disparo já está em andamento/);
  unlinkSync(lockPath);

  writeFileSync(lockPath, "9999999\n");
  const outLockOrfao = rodar([], { AVISO_AGORA_ISO: "2026-12-17T03:02:00.000Z" });
  assert.match(outLockOrfao, /prontos: 0, aguardando janela: 0/);

  // 4. Validação de env inválido
  assert.throws(
    () =>
      execFileSync("node", [SCRIPT], {
        env: {
          ...process.env,
          VOLT_DB_PATH: dbPath,
          AVISO_LOCK_PATH: lockPath,
          AVISO_ATRASO_MINUTOS: "",
        },
        stdio: "pipe",
      }),
    /AVISO_ATRASO_MINUTOS inválido/
  );

  console.log("SUITE DE TESTES PASSOU (4/4 blocos ok)");
} finally {
  limpar();
}
