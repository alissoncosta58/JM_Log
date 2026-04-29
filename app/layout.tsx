import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata: Metadata = {
  title: 'JM Log — Entregas Rápidas',
  description: 'Solicite sua entrega rápida. Calculamos a distância real e o valor na hora.',
  keywords: ['entrega rápida', 'motoboy', 'frete', 'JM Log'],
  openGraph: {
    title: 'JM Log — Entregas Rápidas',
    description: 'Solicite sua entrega com preço calculado pela distância real.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Toaster position="top-right" theme="dark" richColors closeButton />
      </body>
    </html>
  );
}

