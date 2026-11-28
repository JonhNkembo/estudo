import { Bricolage_Grotesque } from 'next/font/google';
import RegisterSW from '@/components/RegisterSW';
import './globals.css';

const font = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Estudo', description: 'Seu tutor de estudos.',
  appleWebApp: { capable: true, title: 'Estudo', statusBarStyle: 'default' },
  icons: { apple: '/icon-192.png' },
};
export const viewport = { themeColor: '#4F3FE8', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={font.className}>{children}<RegisterSW /></body>
    </html>
  );
}
