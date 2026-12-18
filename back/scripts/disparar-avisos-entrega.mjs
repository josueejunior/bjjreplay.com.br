#!/usr/bin/env node
/**
 * Disparo de "sua luta está no ar" no BJJ Replay (academia).
 * Regras (P1210-1 + P1216-2):
 * - Dispara 10 minutos após o upload da luta (agrupando as lutas que subiram nessa janela).
 * - No máximo 1 e-mail por atleta por dia (fuso America/Sao_Paulo).
 * - Link direto para https://bjjreplay.com.br/biblioteca.
 * - Bloco + botão para seguir e marcar @bjjreplaybr no Instagram.
 *
 * Uso:
 *   node scripts/disparar-avisos-entrega.mjs            # ensaio
 *   node scripts/disparar-avisos-entrega.mjs --valendo  # envia e marca aviso_enviado_em
 */
import Database from "better-sqlite3";
import nodemailer from "nodemailer";
import { openSync, closeSync, unlinkSync, writeFileSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const VALENDO = process.argv.includes("--valendo");
const rawAtraso = process.env.AVISO_ATRASO_MINUTOS;
const ATRASO_MINUTOS = rawAtraso === undefined ? 10 : rawAtraso.trim() === "" ? NaN : Number(rawAtraso);
if (!Number.isFinite(ATRASO_MINUTOS) || ATRASO_MINUTOS < 0) {
  throw new Error(`AVISO_ATRASO_MINUTOS inválido: "${rawAtraso}"`);
}
const ATRASO_MS = ATRASO_MINUTOS * 60 * 1000;

const DEFAULT_DB_PATH = resolve(join(process.cwd(), "data", "volt.db"));
const DB_PATH = resolve(process.env.VOLT_DB_PATH || DEFAULT_DB_PATH);
const rawAgora = process.env.AVISO_AGORA_ISO;
const AGORA_MS = rawAgora === undefined ? Date.now() : Date.parse(rawAgora);
if (!Number.isFinite(AGORA_MS)) {
  throw new Error(`AVISO_AGORA_ISO inválido: "${rawAgora}"`);
}
const AGORA = new Date(AGORA_MS);

// Lock exclusivo de processo com recuperação de lock órfão (PID morto ou TTL > 15 min)
const LOCK_PATH = process.env.AVISO_LOCK_PATH || `${DB_PATH}.avisos.lock`;
const LOCK_TTL_MS = 15 * 60 * 1000;
const LOCK_GRACE_MS = 5000;
let lockFd = null;

function tentarLimparLockOrfao() {
  try {
    const st = statSync(LOCK_PATH);
    const idadeMs = Date.now() - st.mtimeMs;
    const rawPid = readFileSync(LOCK_PATH, "utf8").trim();
    const pid = Number(rawPid);
    const expirado = idadeMs > LOCK_TTL_MS;
    if (!rawPid || !Number.isInteger(pid) || pid <= 0) {
      // Evita TOCTOU logo após openSync antes do writeFileSync terminar
      if (idadeMs > LOCK_GRACE_MS || expirado) {
        unlinkSync(LOCK_PATH);
        return true;
      }
      return false;
    }
    let vivo = false;
    try {
      process.kill(pid, 0);
      vivo = true;
    } catch (e) {
      vivo = e && e.code === "EPERM";
    }
    if (!vivo || expirado) {
      unlinkSync(LOCK_PATH);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

const liberarLock = () => {
  if (lockFd !== null) {
    try { closeSync(lockFd); } catch {}
    lockFd = null;
    try { unlinkSync(LOCK_PATH); } catch {}
  }
};

for (let tentativa = 0; tentativa < 2; tentativa++) {
  try {
    lockFd = openSync(LOCK_PATH, "wx");
    try {
      writeFileSync(lockFd, `${process.pid}\n`);
    } catch (e) {
      liberarLock();
      throw e;
    }
    break;
  } catch (err) {
    if (err && err.code === "EEXIST") {
      if (tentativa === 0 && tentarLimparLockOrfao()) continue;
      console.log(`[${AGORA.toISOString()}] Outro disparo já está em andamento (${LOCK_PATH}); saindo.`);
      process.exit(0);
    }
    throw err;
  }
}
process.on("exit", liberarLock);
process.on("SIGINT", () => { liberarLock(); process.exit(130); });
process.on("SIGTERM", () => { liberarLock(); process.exit(143); });

const diaBRT = (dateLike) =>
  new Date(dateLike).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

const parseTimestampUTC = (valor) => {
  if (typeof valor !== "string" || !valor.trim()) return NaN;
  const s = valor.trim();
  // Normaliza formato SQLite "YYYY-MM-DD HH:MM:SS" sem fuso para ISO UTC
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(s) && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
    return Date.parse(s.replace(" ", "T") + "Z");
  }
  return Date.parse(s);
};

const db = new Database(DB_PATH);

const cols = db.prepare("PRAGMA table_info(biblioteca_lutas)").all().map((c) => c.name);
if (!cols.includes("aviso_enviado_em")) {
  db.exec("ALTER TABLE biblioteca_lutas ADD COLUMN aviso_enviado_em TEXT");
  // Marca entregas anteriores a hoje como históricas para não disparar retroativo antigo
  const hojeInit = diaBRT(AGORA);
  db.prepare("UPDATE biblioteca_lutas SET aviso_enviado_em = 'HISTORICO' WHERE data < ? AND substr(queued_at, 1, 10) < ?").run(hojeInit, hojeInit);
}
db.exec("CREATE INDEX IF NOT EXISTS idx_biblioteca_lutas_aviso ON biblioteca_lutas (status, aviso_enviado_em)");

const hojeBRT = diaBRT(AGORA);
const corte48hISO = new Date(AGORA_MS - 48 * 60 * 60 * 1000).toISOString();

// Atletas que já receberam e-mail hoje (em horário de Brasília) não recebem segundo e-mail no mesmo dia
const jaRecebeuHoje = new Set(
  db
    .prepare(
      `SELECT aluno_id, aviso_enviado_em
         FROM biblioteca_lutas
        WHERE aviso_enviado_em IS NOT NULL
          AND aviso_enviado_em NOT IN ('HISTORICO', 'LIMITE_DIARIO')
          AND aviso_enviado_em >= ?`
    )
    .all(corte48hISO)
    .filter((r) => {
      const ms = parseTimestampUTC(r.aviso_enviado_em);
      return Number.isFinite(ms) && diaBRT(ms) === hojeBRT;
    })
    .map((r) => r.aluno_id)
);

const pendentes = db
  .prepare(
    `SELECT l.id_luta, l.aluno_id, l.data, l.queued_at, l.match_label, l.mat, l.duracao_s,
            u.name, u.email
       FROM biblioteca_lutas l
       JOIN users u ON u.id = l.aluno_id
      WHERE l.status = 'ENTREGUE'
        AND l.aviso_enviado_em IS NULL
        AND l.retirada_em IS NULL
      ORDER BY u.name, l.id_luta ASC`
  )
  .all();

const agrupado = new Map();
const bloqueadasLimiteDiario = [];
for (const l of pendentes) {
  if (jaRecebeuHoje.has(l.aluno_id)) {
    bloqueadasLimiteDiario.push(l);
    continue;
  }
  const ms = parseTimestampUTC(l.queued_at);
  if (!Number.isFinite(ms)) {
    console.error(`[${AGORA.toISOString()}] queued_at inválido na luta ${l.id_luta}: "${l.queued_at}" (ignorado)`);
    continue;
  }
  if (!agrupado.has(l.aluno_id)) {
    agrupado.set(l.aluno_id, { nome: l.name, email: l.email, lutas: [], primeiraMs: Infinity });
  }
  const entry = agrupado.get(l.aluno_id);
  entry.lutas.push(l);
  if (ms < entry.primeiraMs) entry.primeiraMs = ms;
}

if (VALENDO && bloqueadasLimiteDiario.length > 0) {
  const marcarLimite = db.prepare("UPDATE biblioteca_lutas SET aviso_enviado_em = 'LIMITE_DIARIO' WHERE id_luta = ?");
  db.transaction((lutas) => {
    for (const l of lutas) marcarLimite.run(l.id_luta);
  })(bloqueadasLimiteDiario);
}

const porAtleta = new Map();
const aguardandoJanela = [];
for (const [alunoId, entry] of agrupado.entries()) {
  if (AGORA_MS - entry.primeiraMs >= ATRASO_MS) {
    porAtleta.set(alunoId, entry);
  } else {
    aguardandoJanela.push(entry);
  }
}

const escapar = (s) => String(s ?? "").replace(/[&<>"\x27]/g, (c) => `&#${c.charCodeAt(0)};`);

const formatarDuracao = (s) => {
  if (!s || s <= 0) return "";
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return sec > 0 ? `${m}m${String(sec).padStart(2, "0")}s` : `${m} min`;
};

const extrairRola = (label, idx) => {
  const m = String(label ?? "").match(/-r(\d+)-/i);
  return m ? `Rola #${m[1]}` : `Luta #${idx + 1}`;
};

const formatarData = (iso) => {
  if (!iso) return hojeBRT.split("-").reverse().join("/");
  const p = String(iso).slice(0, 10).split("-");
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
};

function montarHtml(atleta) {
  const primeiroNome = escapar((atleta.nome || "Atleta").trim().split(/\s+/)[0]);
  const qtd = atleta.lutas.length;
  const plural = qtd > 1;
  const titulo = plural ? "Suas lutas de hoje já estão no ar." : "Sua luta de hoje já está no ar.";
  const subtitulo = plural
    ? `Fala, <strong style="color:#E4E4E7;">${primeiroNome}</strong>! O BJJ Replay acabou de processar o seu treino de hoje e liberou <strong style="color:#FFFFFF;">${qtd} lutas</strong> na sua biblioteca.`
    : `Fala, <strong style="color:#E4E4E7;">${primeiroNome}</strong>! O BJJ Replay acabou de processar o seu treino de hoje e liberou <strong style="color:#FFFFFF;">1 luta</strong> na sua biblioteca.`;

  const linhasLutas = atleta.lutas
    .map((l, idx) => {
      const rola = escapar(extrairRola(l.match_label, idx));
      const dur = formatarDuracao(l.duracao_s);
      const tatame = l.mat ? `Tatame ${escapar(l.mat)}` : "Treino";
      const dataStr = escapar(formatarData(l.data));
      const borda = idx < atleta.lutas.length - 1 ? "border-bottom:1px solid #26262B;" : "";
      return `<div style="padding:10px 0;${borda}color:#FFFFFF;font-size:15px;font-weight:600;">
        🥋 ${rola} · ${tatame} <span style="color:#A1A1AA;font-weight:400;font-size:13px;">(${dur ? dur + " · " : ""}${dataStr})</span>
      </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>${titulo}</title></head>
<body style="margin:0;padding:24px 12px;background-color:#0B0B0E;font-family:-apple-system,BlinkMacSystemFont,\x27Segoe UI\x27,Roboto,Helvetica,Arial,sans-serif;color:#F4F4F5;">
  <div style="max-width:560px;margin:0 auto;background:#141418;border:1px solid #26262B;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#18181D 0%,#1F1215 100%);padding:26px 32px;border-bottom:1px solid #26262B;">
      <span style="font-size:20px;font-weight:800;letter-spacing:0.5px;color:#FFFFFF;">BJJ <span style="color:#E11D48;">REPLAY</span></span>
      <span style="float:right;background:#E11D48;color:#FFFFFF;font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;text-transform:uppercase;letter-spacing:0.6px;">${plural ? "Lutas disponíveis" : "Luta disponível"}</span>
    </div>
    <div style="padding:28px 32px;">
      <h1 style="margin:0 0 10px 0;font-size:23px;line-height:1.3;color:#FFFFFF;font-weight:800;">${titulo}</h1>
      <p style="margin:0 0 22px 0;font-size:15px;line-height:1.6;color:#A1A1AA;">${subtitulo}</p>
      <div style="background:#1A1A20;border:1px solid #2D2D35;border-radius:12px;padding:16px 20px;margin-bottom:22px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#E11D48;font-weight:700;margin-bottom:8px;">Disponível agora na sua conta</div>
        ${linhasLutas}
      </div>
      <div style="text-align:center;margin:24px 0 22px 0;">
        <a href="https://bjjreplay.com.br/biblioteca" style="display:inline-block;background:#E11D48;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:15px;padding:14px 28px;border-radius:10px;">Assistir e baixar minhas lutas &rarr;</a>
        <div style="margin-top:8px;font-size:12px;color:#71717A;">Acesso direto: <a href="https://bjjreplay.com.br/biblioteca" style="color:#A1A1AA;text-decoration:underline;">bjjreplay.com.br/biblioteca</a></div>
      </div>
      <div style="background:linear-gradient(135deg,#1F1421 0%,#1B151E 100%);border:1px solid #3B2335;border-radius:12px;padding:18px 20px;text-align:center;">
        <div style="font-size:14px;font-weight:700;color:#FFFFFF;margin-bottom:6px;">📲 Vai postar sua luta? Marca a gente no Instagram!</div>
        <p style="margin:0 0 14px 0;font-size:13px;line-height:1.5;color:#D4D4D8;">Baixe o vídeo na biblioteca, poste nos Reels ou Stories e marque <strong style="color:#F43F5E;">@bjjreplaybr</strong> para a gente repostar o seu rola.</p>
        <a href="https://www.instagram.com/bjjreplaybr" style="display:inline-block;background:#27272A;border:1px solid #3F3F46;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:13px;padding:10px 18px;border-radius:8px;">Seguir @bjjreplaybr no Instagram</a>
      </div>
    </div>
    <div style="padding:16px 32px;background:#101014;border-top:1px solid #26262B;font-size:12px;color:#71717A;text-align:center;">
      Você recebe no máximo 1 resumo diário quando há luta nova liberada no seu perfil.<br>
      BJJ Replay · <a href="https://bjjreplay.com.br/biblioteca" style="color:#A1A1AA;text-decoration:none;">bjjreplay.com.br</a> · <a href="https://www.instagram.com/bjjreplaybr" style="color:#A1A1AA;text-decoration:none;">@bjjreplaybr</a>
    </div>
  </div>
</body>
</html>`;
}

if (porAtleta.size > 0 || aguardandoJanela.length > 0 || !VALENDO) {
  console.log(
    `[${AGORA.toISOString()}] Disparo BJJ Replay (${VALENDO ? "VALENDO" : "ENSAIO"}, atraso ${ATRASO_MINUTOS}min) — prontos: ${porAtleta.size}, aguardando janela: ${aguardandoJanela.length}`
  );
}

let transporter = null;
const USAR_MOCK = process.env.AVISO_MOCK_TRANSPORT === "1";
if (USAR_MOCK && DB_PATH === DEFAULT_DB_PATH) {
  throw new Error("AVISO_MOCK_TRANSPORT=1 não é permitido contra o banco padrão de produção.");
}
if (VALENDO && porAtleta.size > 0) {
  if (USAR_MOCK) {
    console.log(`[${AGORA.toISOString()}] MODO MOCK ATIVO (nenhum e-mail real será enviado)`);
    transporter = { sendMail: async () => ({ messageId: "mock" }) };
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.hostinger.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
}

const marcar = db.prepare("UPDATE biblioteca_lutas SET aviso_enviado_em = ? WHERE id_luta = ?");
const marcarLote = db.transaction((ts, lutas) => {
  for (const l of lutas) {
    marcar.run(ts, l.id_luta);
  }
});

for (const [alunoId, atleta] of porAtleta.entries()) {
  const qtd = atleta.lutas.length;
  const assunto = qtd > 1 ? `🥋 Suas ${qtd} lutas de hoje já estão no ar — BJJ Replay` : `🥋 Sua luta de hoje já está no ar — BJJ Replay`;
  console.log(` - ${atleta.nome} <${atleta.email}>: ${qtd} luta(s) [${atleta.lutas.map((l) => l.id_luta).join(", ")}]`);
  if (VALENDO) {
    try {
      await transporter.sendMail({
        from: `"BJJ Replay" <${process.env.SMTP_USER || "contato@bjjreplay.com.br"}>`,
        to: atleta.email,
        subject: assunto,
        html: montarHtml(atleta),
      });
      const ts = AGORA.toISOString();
      marcarLote(ts, atleta.lutas);
      console.log(`   -> ENVIADO (${ts})`);
    } catch (err) {
      console.error(`   -> ERRO ao enviar para ${atleta.email}:`, err.message);
    }
  }
}
