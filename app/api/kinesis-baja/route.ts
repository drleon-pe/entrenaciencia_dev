import { NextRequest, NextResponse } from 'next/server';
import { leerJson } from '@/lib/entrada';
import { FUENTE_KINESIS, clienteServicio, leerToken, muchosPedidos } from '@/lib/kinesis';

// Da de baja de los correos de Kinesis. Llega desde baja.html ({ t }) o desde el botón de baja de Gmail y Apple Mail (?t=).
// Es POST a propósito: los filtros de correo abren los enlaces solos y no deben dar de baja a nadie.
export async function POST(req: NextRequest) {
  const directa = req.nextUrl.searchParams.get('t');
  // Las bajas directas salen de los servidores de Gmail, muchas desde la misma conexión: solo las protege la firma.
  if (!directa && muchosPedidos(req, 30)) return NextResponse.json({ error: 'espera' }, { status: 429 });
  const id = leerToken(directa ?? (await leerJson(req, 1_000))?.t, 'baja');
  if (!id) return NextResponse.json({ error: 'enlace_invalido' }, { status: 400 });
  const admin = clienteServicio();
  if (!admin) return NextResponse.json({ error: 'no_disponible' }, { status: 503 });

  const { data, error } = await admin.from('leads').select('survey').eq('id', id).eq('source', FUENTE_KINESIS).maybeSingle();
  if (error) {
    console.error('[kinesis-baja] leer:', error.message);
    return NextResponse.json({ error: 'no_disponible' }, { status: 503 });
  }
  const survey = (data?.survey ?? {}) as Record<string, unknown>;
  if (data && !survey.baja) {
    const r = await admin.from('leads').update({ survey: { ...survey, baja: new Date().toISOString() } }).eq('id', id);
    if (r.error) {
      console.error('[kinesis-baja] guardar:', r.error.message);
      return NextResponse.json({ error: 'no_disponible' }, { status: 503 });
    }
  }
  return NextResponse.json({ ok: true }); // sin registro: ya no hay a quién escribirle
}
