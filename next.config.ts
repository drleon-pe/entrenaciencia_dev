import type { NextConfig } from "next";

// Cabeceras de seguridad para todo el sitio.
const seguridad = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: seguridad }];
  },

  // Keep heavy browser packages out of the webpack bundle — loaded at runtime
  // by the Node.js API routes that need them.
  serverExternalPackages: ['playwright', 'puppeteer-core', '@sparticuz/chromium'],

  // El panel de Kinesis y su ingreso son archivos HTML que se leen en el servidor: hay que incluirlos al publicar.
  outputFileTracingIncludes: { '/data/kinesis': ['./app/data/kinesis/panel.html'], '/data/kinesis/ingreso': ['./app/data/kinesis/ingreso/ingreso.html'] },

  async rewrites() {
    return [
      // Kinesis es la página principal (sitio estático en public/kinesis/). La portada anterior está en la rama respaldo-pagina-principal.
      { source: '/', destination: '/kinesis/index.html' },
      { source: '/kinesis', destination: '/kinesis/index.html' },
      { source: '/dr-gonzalo-leon', destination: '/kinesis/dr-gonzalo-leon.html' }, // perfil indexable
      // Dirección para el bio y los anuncios: misma página; Google sigue viendo una sola gracias al canonical a /
      { source: '/app', destination: '/kinesis/index.html' },
      { source: '/app/:red(ig|tt)', destination: '/kinesis/index.html' }, // bio de Instagram y TikTok; el origen lo anota medicion.js
    ];
  },
  // Suspendidas el 30 dic 2026: por ahora solo está Kinesis. Son redirecciones temporales para poder reabrirlas.
  // Los archivos siguen en el repo y en la rama respaldo-pagina-principal. Quedan abiertas las políticas del curso y las guías PDF.
  async redirects() {
    return [
      '/vsl', '/vsl/:path*', '/neurociencia', '/calculadora',
      '/neurociencia/:p(index|landing|landing-movil|landing-escritorio|prueba-formato|pago|pago-movil|pago-escritorio|gracias).html',
    ].map((source) => ({ source, destination: '/', permanent: false }));
  },
};

export default nextConfig;
