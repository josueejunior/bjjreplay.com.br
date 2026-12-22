'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Flame,
  Medal,
  Play,
  Smartphone,
  Star,
  Sunrise,
  Trophy,
  Video,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { LANDING_MEDIA } from '@/lib/landing/media';
import { LandingMedia } from '@/components/landing/LandingMedia';
import { cn } from '@/lib/utils/cn';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
};

const chartBars = [38, 55, 42, 70, 58, 85, 96];

const leaderboard = [
  { pos: 1, name: 'Diego F.', xp: '2.340', img: 12, accent: 'text-amber-300' },
  { pos: 2, name: 'Você', xp: '2.180', img: 15, accent: 'text-neon', you: true },
  { pos: 3, name: 'Paula R.', xp: '1.950', img: 32, accent: 'text-zinc-400' },
];

const miniBadges = [
  { icon: Flame, earned: true },
  { icon: Sunrise, earned: true },
  { icon: Medal, earned: true },
  { icon: Zap, earned: true },
  { icon: Trophy, earned: false },
  { icon: Star, earned: false },
];

const DIAS_DA_SEMANA = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const DIAS_DE_STREAK = 5;

/** Classes por cor de card (escritas por inteiro para o Tailwind enxergar). */
const CORES = {
  emerald: {
    hover: 'hover:border-emerald-400/30 hover:shadow-[0_0_24px_rgba(52,211,153,0.12)]',
    fundoIcone: 'bg-emerald-400/10',
    icone: 'text-emerald-400',
  },
  red: {
    hover: 'hover:border-red-500/30 hover:shadow-[0_0_24px_rgba(220,38,38,0.12)]',
    fundoIcone: 'bg-red-500/10',
    icone: 'text-red-400',
  },
  sky: {
    hover: 'hover:border-sky-400/30 hover:shadow-[0_0_24px_rgba(56,189,248,0.12)]',
    fundoIcone: 'bg-sky-400/10',
    icone: 'text-sky-400',
  },
  amber: {
    hover: 'hover:border-amber-400/30 hover:shadow-[0_0_24px_rgba(252,211,77,0.12)]',
    fundoIcone: 'bg-amber-400/10',
    icone: 'text-amber-300',
  },
  violet: {
    hover: 'hover:border-violet-400/30 hover:shadow-[0_0_24px_rgba(167,139,250,0.12)]',
    fundoIcone: 'bg-violet-400/10',
    icone: 'text-violet-400',
  },
} as const;

function SeloEmBreve() {
  return (
    <span className="absolute right-5 top-5 rounded-full border border-zinc-700 bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
      Em breve
    </span>
  );
}

type FeatureCardProps = {
  cor: keyof typeof CORES;
  icone: LucideIcon;
  titulo: string;
  texto: string;
  atraso: number;
  emBreve?: boolean;
  children?: ReactNode;
};

function FeatureCard({ cor, icone: Icone, titulo, texto, atraso, emBreve, children }: FeatureCardProps) {
  const c = CORES[cor];
  return (
    <motion.div
      {...fadeUp}
      transition={{ duration: 0.5, delay: atraso, ease: 'easeOut' }}
      className={cn(
        'card-premium top-shine group flex flex-col rounded-3xl border border-zinc-800 p-7 transition-all duration-300 hover:-translate-y-1',
        emBreve && 'relative',
        c.hover
      )}
    >
      {emBreve && <SeloEmBreve />}
      <span className={cn('mb-3 flex h-11 w-11 items-center justify-center rounded-xl', c.fundoIcone)}>
        <Icone className={cn('h-5 w-5', c.icone)} />
      </span>
      <h3 className="text-xl font-bold text-white">{titulo}</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{texto}</p>
      {children}
    </motion.div>
  );
}

function MiniStreak() {
  return (
    <div className="mt-auto pt-6">
      <div className="flex justify-between">
        {DIAS_DA_SEMANA.map((day, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.07, duration: 0.3 }}
            className={
              i < DIAS_DE_STREAK
                ? 'flex h-9 w-9 items-center justify-center rounded-full border border-red-500/40 bg-red-500/15 text-xs font-bold text-red-300'
                : 'flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 text-xs font-medium text-zinc-600'
            }
          >
            {i < DIAS_DE_STREAK ? <Flame className="h-4 w-4" /> : day}
          </motion.span>
        ))}
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-zinc-800">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: '72%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-400"
        />
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        <span className="font-semibold text-red-300">Streak de 5 dias</span> · +72 XP hoje
      </p>
    </div>
  );
}

function MiniGrafico() {
  return (
    <>
      <div className="mt-auto flex h-24 items-end justify-between gap-2 pt-6">
        {chartBars.map((height, i) => (
          <motion.div
            key={i}
            initial={{ height: 0 }}
            whileInView={{ height: `${height}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3 + i * 0.08, ease: 'easeOut' }}
            className={
              i === chartBars.length - 1
                ? 'w-full rounded-t-md bg-gradient-to-t from-sky-500 to-neon'
                : 'w-full rounded-t-md bg-sky-400/25'
            }
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        <span className="font-semibold text-sky-300">+96% de volume</span> esta semana
      </p>
    </>
  );
}

function MiniRanking() {
  return (
    <div className="mt-auto flex flex-col gap-2 pt-6">
      {leaderboard.map((row, i) => (
        <motion.div
          key={row.pos}
          initial={{ opacity: 0, x: -14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 + i * 0.12, duration: 0.4 }}
          className={
            row.you
              ? 'flex items-center gap-3 rounded-xl border border-neon/35 bg-neon/[0.07] px-3 py-2'
              : 'flex items-center gap-3 rounded-xl border border-zinc-800/80 px-3 py-2'
          }
        >
          <span className={`w-4 text-xs font-bold ${row.accent}`}>{row.pos}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.pravatar.cc/48?img=${row.img}`} alt={row.name} className="h-6 w-6 rounded-full" />
          <span
            className={
              row.you
                ? 'flex-1 truncate text-xs font-bold text-neon'
                : 'flex-1 truncate text-xs font-medium text-zinc-300'
            }
          >
            {row.name}
          </span>
          <span className="text-[11px] text-zinc-500">{row.xp} XP</span>
        </motion.div>
      ))}
    </div>
  );
}

function MiniBadges() {
  const conquistadas = miniBadges.filter((b) => b.earned).length;
  return (
    <>
      <div className="mt-auto grid grid-cols-6 gap-2 pt-6">
        {miniBadges.map((badge, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0.5, rotate: -12 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.09, duration: 0.4, type: 'spring' }}
            className={
              badge.earned
                ? 'flex aspect-square items-center justify-center rounded-xl border border-violet-400/35 bg-gradient-to-b from-violet-400/15 to-transparent'
                : 'flex aspect-square items-center justify-center rounded-xl border border-zinc-800 opacity-35 grayscale'
            }
          >
            <badge.icon className={badge.earned ? 'h-4 w-4 text-violet-300' : 'h-4 w-4 text-zinc-600'} />
          </motion.span>
        ))}
      </div>
      <p className="mt-3 text-xs text-zinc-500">
        <span className="font-semibold text-violet-300">
          {conquistadas} de {miniBadges.length}
        </span>{' '}
        conquistas desbloqueadas
      </p>
    </>
  );
}

export function Features() {
  return (
    <section id="features" className="relative overflow-hidden py-28 sm:py-36">
      {/* Textura leve de fundo — foto estática em vez de vídeo */}
      <div className="pointer-events-none absolute inset-0">
        <LandingMedia
          src={LANDING_MEDIA.videos.grappling}
          alt=""
          grayscale
          className="h-full w-full opacity-[0.18] sm:opacity-[0.22]"
        />
        <div className="absolute inset-0 bg-background/88" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-neon/[0.04] blur-3xl" />

        <div className="mx-auto mb-20 max-w-3xl text-center">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Feito para quem <span className="text-neon-gradient">compete consigo mesmo</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-zinc-400">
            Tudo o que você precisa para transformar disciplina em resultado, em um só lugar.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Vídeos exclusivos — card grande com preview */}
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="card-premium top-shine group relative overflow-hidden rounded-3xl border border-zinc-800 transition-all duration-300 hover:-translate-y-1 hover:border-neon/30 hover:shadow-glow lg:col-span-2"
          >
            <div className="relative h-64 overflow-hidden sm:h-72">
              <LandingMedia
                src={LANDING_MEDIA.featuresPreview}
                alt="Replays automáticos"
                grayscale
                className="transition-transform duration-700 group-hover:scale-[1.05]"
              />
              <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-surface via-surface/30 to-transparent" />

              {/* Play central — acima do gradiente, alto contraste */}
              <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-neon shadow-[0_0_28px_rgba(220,38,38,0.55)] ring-2 ring-white/25 transition-transform duration-300 group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-white text-white" />
              </span>

              {/* Chip de duração */}
              <span className="absolute right-4 top-4 rounded-md border border-white/10 bg-black/80 px-2 py-1 text-xs font-medium text-zinc-200 backdrop-blur-sm">
                15:12
              </span>
            </div>

            <div className="p-7">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-neon/10">
                <Video className="h-5 w-5 text-neon" />
              </span>
              <h3 className="text-xl font-bold text-white">Replays automáticos</h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-400">
                A IA reconhece você no tatame, grava cada luta e entrega o replay na sua biblioteca —
                passagem de guarda, raspagem, finalização e muito mais.
              </p>
            </div>
          </motion.div>

          <FeatureCard
            cor="emerald"
            icone={Smartphone}
            titulo="Sua luta em 720p"
            texto="Pronta para assistir e compartilhar, direto no seu celular."
            atraso={0.1}
          />
        </div>

        {/* Em breve — recursos ainda não disponíveis no piloto */}
        <div className="mt-20 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-neon/30 bg-neon/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-neon">
            Em breve
          </span>
          <p className="mx-auto mt-4 max-w-xl text-base text-zinc-400">
            Recursos que ainda não estão no piloto e chegam nas próximas versões.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            cor="red"
            icone={Flame}
            titulo="Streaks e XP"
            texto="Treine todo dia, mantenha a sequência viva e multiplique seus ganhos."
            atraso={0.1}
            emBreve
          >
            <MiniStreak />
          </FeatureCard>
          <FeatureCard
            cor="sky"
            icone={BarChart3}
            titulo="Estatísticas avançadas"
            texto="Métricas de tempo, frequência e intensidade para enxergar sua evolução."
            atraso={0.1}
            emBreve
          >
            <MiniGrafico />
          </FeatureCard>
          <FeatureCard
            cor="amber"
            icone={Trophy}
            titulo="Ranking competitivo"
            texto="Dispute o topo semanal contra a comunidade. Toda segunda recomeça."
            atraso={0.2}
            emBreve
          >
            <MiniRanking />
          </FeatureCard>
          <FeatureCard
            cor="violet"
            icone={Medal}
            titulo="Badges e conquistas"
            texto="Desbloqueie conquistas a cada marco: primeira semana, maratonista, madrugador…"
            atraso={0.3}
            emBreve
          >
            <MiniBadges />
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
