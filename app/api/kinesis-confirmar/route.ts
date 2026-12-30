import { NextRequest, NextResponse } from 'next/server';
import { leerJson } from '@/lib/entrada';
import { CIERRE_KINESIS, CUPOS_KINESIS, FUENTE_KINESIS, clienteServicio, leerToken, muchosPedidos } from '@/lib/kinesis';

// Confirma el correo de una inscripción a Kinesis y asigna el cupo por orden de confirmación.
// Es POST a propósito: los filtros de correo abren los enlaces solos y no deben confirmar a nadie.
export async function POST(req: NextRequest) {
  if (muchosPedidos(req, 30)) return NextResponse.json({ error: 'espera' }, { status: 429 });
  const id = leerToken((await leerJson(req, 1_000))?.t);
  if (!id) return NextResponse.json({ error: 'enlace_invalido' }, { status: 400 });
  const admin = clienteServicio();
  if (!admin) return NextResponse.json({ error: 'no_disponible' }, { status: 503 });

  const leer = () => admin.from('leads').select('survey').eq('id', id).eq('source', FUENTE_KINESIS).maybeSingle();
  const falla = (que: string, m: string) => {
    console.error(`[kinesis-confirmar] ${que}:`, m);
    return NextResponse.json({ error: 'no_disponible' }, { status: 503 });
  };

  let { data, error } = await leer();
  if (error) return falla('leer', error.message);
  if (!data) return NextResponse.json({ error: 'enlace_invalido' }, { status: 400 }); // se dio de baja
  let survey = (data.survey ?? {}) as Record<string, unknown>;

  if (!survey.confirmado) {
    // Solo confirma si nadie lo hizo antes: abrir el enlace dos veces no cambia el orden.
    const { baja: _baja, ...resto } = survey; // confirmar deja sin efecto una baja anterior
    const r = await admin.from('leads').update({ survey: { ...resto, confirmado: new Date().toISOString() } })
      .eq('id', id).is('survey->>confirmado', null);
    if (r.error) return falla('confirmar', r.error.message);
    ({ data, error } = await leer());
    if (error || !data) return falla('releer', error?.message ?? 'sin registro');
    survey = data.survey as Record<string, unknown>;
  }

  if (typeof survey.cupo !== 'boolean') {
    const { count, error: e } = await admin.from('leads').select('id', { count: 'exact', head: true })
      .eq('source', FUENTE_KINESIS).lte('survey->>confirmado', String(survey.confirmado));
    if (e || count === null) return falla('contar', e?.message ?? 'sin cuenta');
    survey = { ...survey, cupo: count <= CUPOS_KINESIS && Date.parse(String(survey.confirmado)) < CIERRE_KINESIS };
    const g = await admin.from('leads').update({ survey }).eq('id', id);
    if (g.error) return falla('guardar cupo', g.error.message);
  }
  return NextResponse.json({ ok: true, cupo: survey.cupo, cerrada: Date.now() >= CIERRE_KINESIS });
}
