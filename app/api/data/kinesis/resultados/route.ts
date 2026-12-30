import { NextResponse } from 'next/server';
import { leerSesion } from '@/lib/panel/sesion';
import { leerResultados } from '@/lib/panel/kinesis-resultados';

// Totales de la página de Kinesis entre dos días de Lima, ambos incluidos (?desde=2027-01-01&hasta=2027-01-07).
export async function GET(request: Request) {
  if (!(await leerSesion())) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const q = new URL(request.url).searchParams;
  const dia = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(q.get(k) ?? '') ? Date.parse(`${q.get(k)}T00:00:00-05:00`) : NaN);
  const desde = dia('desde'), hasta = dia('hasta') + 86_400_000;
  if (!(desde < hasta)) return NextResponse.json({ error: 'Rango de fechas inválido' }, { status: 400 });
  try {
    return NextResponse.json(await leerResultados(desde, hasta), { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[panel] resultados kinesis', e);
    return NextResponse.json({ error: 'No se pudieron leer los datos' }, { status: 500 });
  }
}
