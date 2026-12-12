import type { Metadata } from 'next';
import { Inter, Barlow_Condensed } from 'next/font/google';
import './globals.css';
import { BeltThemeProvider } from '@/components/providers/BeltThemeProvider';
import { MswProvider } from '@/components/providers/MswProvider';
import { AuthProvider } from '@/lib/hooks/useAuth';
import { ToastProvider } from '@/components/ui/Toast';
import { RastreioVisita } from '@/components/providers/RastreioVisita';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-display' });

export const metadata: Metadata = {
  title: 'BJJ Replay — Seus replays de luta, automáticos',
  description:
    'Replays de Jiu-Jitsu capturados pelas câmeras da academia e editados com IA. Biblioteca pessoal, histórico de lutas e streaming via CDN para atletas e academias.',
  icons: {
    icon: [
      { url: '/favicon.ico?v=8', sizes: 'any' },
      { url: '/favicon-32.png?v=8', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/logo-icon-180.png?v=8', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico?v=8'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} ${barlow.variable} font-sans bg-background text-zinc-100 antialiased`}>
        <MswProvider>
          <AuthProvider>
            <BeltThemeProvider>
              <ToastProvider>
                <RastreioVisita />
                {children}
              </ToastProvider>
            </BeltThemeProvider>
          </AuthProvider>
        </MswProvider>
      </body>
    </html>
  );
}
