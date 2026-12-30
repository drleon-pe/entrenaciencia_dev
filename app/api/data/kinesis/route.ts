import { NextResponse } from 'next/server';
import { leerSesion } from '@/lib/panel/sesion';
import { esEstado, leerListaKinesis } from '@/lib/panel/kinesis';
import { ESTADOS_KINESIS } from '@/lib/kinesis';

// Descarga la lista de Kinesis en CSV, completa o de un solo estado (?estado=sin_confirmar).
export async function GET(request: Request) {
  const correo = await leerSesion();
  if (!correo) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const estado = new URL(request.url).searchParams.get('estado');
  if (estado && !esEstado(estado)) return NextResponse.json({ error: 'Estado inválido' }, { status: 400 });
  try {
    const filas = (await leerListaKinesis()).filter((f) => !estado || f.estado === estado);
    // Un nombre que empiece con =, +, - o @ se ejecutaría como fórmula al abrirlo en Excel.
    const celda = (v: string | number) => `"${String(v).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;
    const csv = [['Nombre', 'Correo', 'Estado', 'País', 'Origen', 'Campaña', 'Inscripción', 'Confirmación', 'Recordatorios'],
      ...filas.map((f) => [f.nombre, f.correo, ESTADOS_KINESIS[f.estado], f.pais, f.origen, f.campana, f.fecha, f.confirmado, f.recordatorios]),
    ].map((r) => r.map(celda).join(',')).join('\r\n');
    console.info('[panel] lista kinesis descargada', { por: correo, estado: estado ?? 'todos', filas: filas.length });
    return new NextResponse(`\uFEFF${csv}`, {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="kinesis-${(estado ?? 'todos').replace('_', '-')}.csv"` },
    });
  } catch (e) {
    console.error('[panel] lista kinesis', e);
    return NextResponse.json({ error: 'No se pudo leer la lista' }, { status: 500 });
  }
}
