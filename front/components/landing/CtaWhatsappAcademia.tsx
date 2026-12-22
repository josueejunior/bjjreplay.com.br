import type { ReactNode } from 'react';
import { WHATSAPP_ACADEMIA } from '@/lib/landing/contato';
import { cn } from '@/lib/utils/cn';

/** Botão vermelho que abre o WhatsApp de vendas com a mensagem do dono de academia (hero e seção Para a sua academia). */
export function CtaWhatsappAcademia({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a
      href={WHATSAPP_ACADEMIA}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex min-h-[3.25rem] items-center justify-center rounded bg-bjj-red px-8 text-center font-semibold text-white transition-colors hover:bg-red-800',
        className
      )}
    >
      {children}
    </a>
  );
}
