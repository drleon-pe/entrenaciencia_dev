import { NextResponse } from 'next/server';

// Primera dirección del panel, publicada el 30 dic 2026: se conserva para que los enlaces guardados sigan funcionando.
export const GET = (request: Request) => NextResponse.redirect(new URL('/data/kinesis', request.url));
