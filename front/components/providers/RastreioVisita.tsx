'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { registrarVisita } from '@/lib/api/endpoints';

/** Uma visita por troca de página, para a aba Acessos do admin. */
export function RastreioVisita() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) registrarVisita(pathname);
  }, [pathname]);
  return null;
}
