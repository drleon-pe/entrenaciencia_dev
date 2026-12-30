import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { leerSesion, panelConfigurado } from '@/lib/panel/sesion';

// Panel de Kinesis, aparte del panel del curso (/data). Es una página propia (panel.html) para conservar su diseño;
// los datos llegan de /api/data/kinesis/resultados y /api/data/kinesis/inscritos.
export async function GET(request: Request) {
  if (!panelConfigurado() || !(await leerSesion())) return NextResponse.redirect(new URL('/data/kinesis/ingreso', request.url));
  const html = await readFile(path.join(process.cwd(), 'app/data/kinesis/panel.html'), 'utf8');
  return new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}
