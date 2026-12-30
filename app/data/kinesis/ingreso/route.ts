import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { crearSesion, credencialesValidas, leerSesion, panelConfigurado } from '@/lib/panel/sesion';

// Ingreso al panel de Kinesis. Usa los mismos correos y contraseña que el panel del curso.
async function pagina(error = '', status = 200) {
  const html = await readFile(path.join(process.cwd(), 'app/data/kinesis/ingreso/ingreso.html'), 'utf8');
  return new NextResponse(html.replace('<!--ERROR-->', error && `<p id="error" role="alert">${error}</p>`), {
    status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}

export async function GET(request: Request) {
  if (!panelConfigurado()) return pagina('Falta configurar la contraseña del panel en Vercel.');
  return (await leerSesion()) ? NextResponse.redirect(new URL('/data/kinesis', request.url)) : pagina();
}

export async function POST(request: Request) {
  const origen = request.headers.get('origin'); // el formulario solo se acepta desde esta misma web
  if (origen && (!URL.canParse(origen) || new URL(origen).host !== request.headers.get('host'))) return pagina('Vuelve a intentarlo desde esta página.', 403);
  const datos = await request.formData().catch(() => null), correo = String(datos?.get('correo') ?? '').trim();
  if (!panelConfigurado() || !credencialesValidas(correo, String(datos?.get('clave') ?? ''))) {
    await new Promise((r) => setTimeout(r, 800)); // frena intentos repetidos
    return pagina('Correo o contraseña incorrectos.', 401);
  }
  await crearSesion(correo);
  return NextResponse.redirect(new URL('/data/kinesis', request.url), 303);
}
