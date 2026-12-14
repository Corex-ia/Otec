/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // ── Clickjacking protection ──────────────────────────────────────────
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // ── MIME sniffing protection ──────────────────────────────────────────
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // ── Referrer leakage ──────────────────────────────────────────────────
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // ── HSTS (HTTPS only — desactivar en desarrollo local si se usa HTTP) ─
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          {
            key: 'Permissions-Policy',
            // Jitsi (8x8.vc) necesita cámara/micrófono/display-capture/fullscreen.
            // El resto de rutas no debería acceder a periféricos sensibles.
            value: [
              'camera=(self "https://8x8.vc")',
              'microphone=(self "https://8x8.vc")',
              'display-capture=(self "https://8x8.vc")',
              'fullscreen=(self "https://8x8.vc")',
            ].join(', '),
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // 'unsafe-eval' requerido por el SDK de Jitsi (8x8.vc) que evalúa
              // código dinámicamente. Eliminar si se migra a una integración sin eval.
              // 'unsafe-inline' requerido por scripts de Jitsi y Firebase.
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://8x8.vc https://www.googletagmanager.com https://www.google-analytics.com",
              "frame-src 'self' https://8x8.vc",
              "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://firestore.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.supabase.co wss://*.supabase.co https://8x8.vc wss://8x8.vc",
              "media-src 'self' blob: https:",
              "img-src 'self' data: blob: https:",
              // 'unsafe-inline' en style-src requerido por Tailwind CSS (clases dinámicas).
              // Mitigar con nonces o extrayendo estilos críticos en una versión futura.
              "style-src 'self' 'unsafe-inline' https://8x8.vc https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "worker-src 'self' blob:",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
