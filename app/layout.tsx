import './globals.css';
import type { Metadata } from 'next';
import Script from 'next/script';
import { Toaster } from 'sonner';
import { LayoutWrapper } from '@/components/corporate/layout-wrapper';

export const metadata: Metadata = {
  metadataBase: new URL('https://elpoderdecrear.cl'),
  title: {
    default: 'El Poder de Crear — OTEC Certificada SENCE Chile',
    template: '%s | El Poder de Crear',
  },
  description: 'Organismo Técnico de Capacitación (OTEC) certificado NCh 2728:2015. Programas de capacitación empresarial con franquicia tributaria SENCE para empresas y profesionales en Chile.',
  keywords: [
    'OTEC Chile',
    'capacitación SENCE',
    'franquicia tributaria',
    'capacitación empresarial Chile',
    'NCh 2728',
    'El Poder de Crear',
  ],
  openGraph: {
    siteName: 'El Poder de Crear — OTEC',
    locale: 'es_CL',
    type: 'website',
  },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
        <LayoutWrapper>{children}</LayoutWrapper>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
