import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { sendKinesisConfirmar } from '@/lib/email/send';
import { CIERRE_KINESIS, CUPOS_KINESIS, FUENTE_KINESIS, clienteServicio, enlacesKinesis } from '@/lib/kinesis';

export const maxDuration = 60;

const HORA = 3_600_000, DIA = 24 * HORA;
const POR_VEZ = 40; // el plan gratuito de Resend permite unos 100 correos al día, contando los de la app
const PAUSA = process.env.RESEND_BASE_URL ? 0 : 600; // Resend acepta pocos envíos por segundo

/** Qué recordatorio le toca a un registro sin confirmar, o null. Como máximo dos por persona. */
function toca(s: Record<string, unknown>, creado: string, ahora: number): 1 | 2 | null {
  if (Number(s.recordatorio_fallas) >= 3) return null; // dirección que no recibe
  const n = Number(s.recordatorios) || 0;
  const ultimo = Math.max(Date.parse(creado), Date.parse(String(s.enviado)) || 0, Date.parse(String(s.recordado)) || 0);
  if (n < 2 && ahora >= CIERRE_KINESIS - 3 * DIA && ahora < CIERRE_KINESIS && ahora - ultimo >= (n ? 47 : 23) * HORA) return 2;
  return n === 0 && ahora - ultimo >= 23 * HORA ? 1 : null;
}

// Lo llama Vercel una vez al día (vercel.json). Se enciende con KINESIS_RECORDAR=1 y necesita CRON_SECRET.
export async function GET(req: NextRequest) {
  const clave = process.env.CRON_SECRET ?? '';
  const a = Buffer.from(req.headers.get('authorization') ?? ''), b = Buffer.from(`Bearer ${clave}`);
  if (clave.length < 16 || a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  if (process.env.KINESIS_RECORDAR !== '1') return NextResponse.json({ ok: true, apagado: true });
  const admin = clienteServicio();
  if (!admin) return NextResponse.json({ error: 'no_disponible' }, { status: 503 });

  const ahora = Date.now();
  const [lista, llenos] = await Promise.all([
    admin.from('leads').select('id, created_at, email, name, survey').eq('source', FUENTE_KINESIS)
      .is('survey->>confirmado', null).is('survey->>baja', null).eq('survey->>consentimiento', 'true')
      .order('created_at', { ascending: true }).limit(1000),
    admin.from('leads').select('id', { count: 'exact', head: true }).eq('source', FUENTE_KINESIS).eq('survey->>cupo', 'true'),
  ]);
  if (lista.error || llenos.error || llenos.count === null) {
    console.error('[kinesis-recordar] leer:', lista.error?.message ?? llenos.error?.message);
    return NextResponse.json({ error: 'no_disponible' }, { status: 503 });
  }
  // Sin cupos libres no se ofrece un cupo: se invita a confirmar para la lista de espera.
  const cerrada = ahora >= CIERRE_KINESIS || llenos.count >= CUPOS_KINESIS;

  let enviados = 0, fallidos = 0;
  for (const p of lista.data ?? []) {
    if (enviados + fallidos >= POR_VEZ) break;
    const survey = (p.survey ?? {}) as Record<string, unknown>, cual = toca(survey, p.created_at, ahora);
    if (!cual) continue;
    // Primero se anota y después se envía: si dos procesos coinciden, solo uno lo manda.
    const n = Number(survey.recordatorios) || 0;
    const base = admin.from('leads').update({ survey: { ...survey, recordatorios: cual, recordado: new Date().toISOString() } })
      .eq('id', p.id).is('survey->>confirmado', null).is('survey->>baja', null);
    const { data: mio, error } = await (n ? base.eq('survey->>recordatorios', String(n)) : base.is('survey->>recordatorios', null)).select('id');
    if (error) { console.error('[kinesis-recordar] anotar:', error.message); fallidos++; continue; }
    if (!mio?.length) continue;
    const r = await sendKinesisConfirmar({ to: p.email, name: p.name, cerrada, recordatorio: cual, ...enlacesKinesis(p.id) });
    if (r.sent) enviados++;
    else {
      fallidos++; // se deja como estaba para intentarlo mañana
      await admin.from('leads').update({ survey: { ...survey, recordatorio_fallas: (Number(survey.recordatorio_fallas) || 0) + 1 } }).eq('id', p.id).is('survey->>confirmado', null).is('survey->>baja', null);
      if (fallidos >= 5) break; // el servicio de correo no responde
    }
    if (PAUSA) await new Promise((s) => setTimeout(s, PAUSA));
  }
  console.info('[kinesis-recordar]', { enviados, fallidos });
  return NextResponse.json({ ok: true, enviados, fallidos });
}
