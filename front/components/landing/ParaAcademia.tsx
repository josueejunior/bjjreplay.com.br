'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Building2 } from 'lucide-react';
import { WHATSAPP_ACADEMIA } from '@/lib/landing/contato';

export function ParaAcademia() {
  return (
    <section id="para-academia" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="card-premium top-shine mx-auto max-w-3xl rounded-3xl border border-zinc-800 p-8 text-center sm:p-12"
      >
        <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-neon/10">
          <Building2 className="h-6 w-6 text-neon" />
        </span>
        <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          Para a sua <span className="text-neon-gradient">academia</span>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          O BJJ REPLAY entrega a luta de cada aluno editada no celular, sem dar trabalho para a
          equipe. Para a academia, é retenção — o aluno se vê evoluindo — e uma receita nova com
          a assinatura dos atletas.
        </p>
        <a
          href={WHATSAPP_ACADEMIA}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded bg-bjj-red px-8 text-base font-semibold text-white transition-colors hover:bg-red-800 sm:text-lg"
        >
          Falar sobre as vagas de parceiro fundador <ArrowRight className="h-4 w-4" />
        </a>
      </motion.div>
    </section>
  );
}
