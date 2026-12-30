import { NextResponse } from 'next/server';
import { CUPOS_KINESIS, ESTADOS_KINESIS } from '@/lib/kinesis';
import { leerListaKinesis } from '@/lib/panel/kinesis';
import { leerSesion } from '@/lib/panel/sesion';

// Lista de inscritos para el panel de Kinesis. La descarga en CSV está en /api/data/kinesis.
export async function GET() {
  if (!(await leerSesion())) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  try {
    const filas = (await leerListaKinesis()).map(({ nombre, correo, estado, pais, origen, fecha, recordatorios }) => ({ nombre, correo, estado, pais, origen, fecha, recordatorios }));
    return NextResponse.json({ filas, estados: ESTADOS_KINESIS, cupos: CUPOS_KINESIS }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[panel] inscritos kinesis', e);
    return NextResponse.json({ error: 'No se pudo leer la lista' }, { status: 500 });
  }
}
