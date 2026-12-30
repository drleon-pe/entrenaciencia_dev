import { NextResponse } from 'next/server';
import { cerrarSesion } from '@/lib/panel/sesion';

export async function POST(request: Request) {
  await cerrarSesion();
  return NextResponse.redirect(new URL('/data/kinesis/ingreso', request.url), 303);
}
