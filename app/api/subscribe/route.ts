import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { correo, leerJson, texto } from '@/lib/entrada';

// Listas donde cada correo puede inscribirse una sola vez.
const UNA_VEZ = new Set(['Lista de espera ECC', 'Lista de espera Kinesis']);

// Kinesis: los primeros 100 registros reciben el mes gratis; los demás quedan en lista de espera.
const CUPOS_KINESIS = 100;
const CIERRE_KINESIS = Date.parse('2027-01-16T00:00:00-05:00'); // viernes 15 de enero, medianoche de Lima; igual que en public/app/app.js

const PDF_DOWNLOAD_URLS: Record<string, string> = {
  'Pierde Grasa con Ciencia': `${process.env.SUPABASE_URL}/storage/v1/object/public/guides/Entrena%20con%20Ciencia%20-%20Guia%20Perdida%20de%20Peso.pdf`,
  'Proteína con Ciencia':     `${process.env.SUPABASE_URL}/storage/v1/object/public/guides/Entrena%20con%20Ciencia%20-%20Guia%20Proteina.pdf`,
};

function extractCountryCode(whatsapp: string | null): string | null {
  if (!whatsapp) return null;
  const cleaned = whatsapp.replace(/[\s\-\(\)]/g, '');
  const match = cleaned.match(/^\+?(\d{1,3})/);
  return match ? `+${match[1]}` : null;
}

// País de la conexión: Vercel lo agrega a cada pedido a partir de la IP; la IP no se guarda.
function paisDeConexion(req: NextRequest): { pais: string; pais_codigo: string } | null {
  const codigo = (req.headers.get('x-vercel-ip-country') ?? '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(codigo)) return null;
  let pais = codigo;
  try { pais = new Intl.DisplayNames(['es'], { type: 'region' }).of(codigo) ?? codigo; } catch {}
  return { pais, pais_codigo: codigo };
}

// Solo pasan los datos conocidos de cada formulario, con largo máximo.
function limpiarSurvey(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const s = v as Record<string, unknown>, o: Record<string, unknown> = {};
  for (const k of ['producto', 'pais', 'pais_codigo', 'pagina', 'fecha']) { const t = texto(s[k], 120); if (t) o[k] = t; }
  if (s.consentimiento === true) o.consentimiento = true;
  return Object.keys(o).length ? o : null;
}

export async function POST(req: NextRequest) {
  const body = await leerJson(req);
  const email = correo(body?.email);
  if (!body || !email) {
    return NextResponse.json({ error: 'Email inválido' }, { status: 400 });
  }
  const name = texto(body.name, 80), whatsapp = texto(body.whatsapp, 30), source = texto(body.source, 80);
  const esKinesis = source === 'Lista de espera Kinesis', esLista = !!source && UNA_VEZ.has(source);
  const survey = limpiarSurvey(body.survey);
  // Trampa para bots: el campo "empresa" no se ve; una persona nunca lo llena.
  if (texto(body.empresa, 200)) return NextResponse.json({ ok: true, downloadUrl: null });
  if (esLista && survey?.consentimiento !== true) {
    return NextResponse.json({ error: 'falta_consentimiento' }, { status: 400 });
  }

  // La clave anónima no puede leer leads; la verificación usa la de servicio (solo en el servidor).
  if (source && UNA_VEZ.has(source) && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    const correo = String(email).trim().replace(/[\\%_]/g, (c) => `\\${c}`);
    const { data, error: errBusca } = await admin
      .from('leads')
      .select('id')
      .eq('source', source)
      .ilike('email', correo)
      .limit(1);
    if (errBusca) console.error('Supabase duplicate check error:', errBusca.message);
    else if (data && data.length) {
      return NextResponse.json({ error: 'ya_registrado' }, { status: 409 });
    }
  }

  const { error } = await supabase.from('leads').insert({
    name:                     name,
    email,
    whatsapp:                 whatsapp,
    whatsapp_country_code:    extractCountryCode(whatsapp),
    source:                   source,
    // Si el formulario no preguntó el país, se completa con el de la conexión.
    survey:                   esKinesis ? { ...survey, ...paisDeConexion(req) } : survey,
    anonymous_id:             texto(body.anonymous_id, 200),
    session_id:               texto(body.session_id, 200),
    utm_source:               texto(body.utm_source, 200),
    utm_medium:               texto(body.utm_medium, 200),
    utm_campaign:             texto(body.utm_campaign, 200),
    utm_content:              texto(body.utm_content, 200),
    utm_term:                 texto(body.utm_term, 200),
    first_touch_utm_source:   texto(body.first_touch_utm_source, 200),
    first_touch_utm_medium:   texto(body.first_touch_utm_medium, 200),
    first_touch_utm_campaign: texto(body.first_touch_utm_campaign, 200),
    first_touch_utm_content:  texto(body.first_touch_utm_content, 200),
    first_touch_utm_term:     texto(body.first_touch_utm_term, 200),
  });

  if (error) {
    console.error('Supabase insert error:', error.message);
    // En las listas de espera no hay nada que descargar: si no se guardó, la persona tiene que saberlo.
    if (esLista) {
      return NextResponse.json({ error: 'no_guardado' }, { status: 500 });
    }
    // Don't block the user — return the download URL even if lead capture fails.
  }

  const downloadUrl = source ? (PDF_DOWNLOAD_URLS[source] ?? null) : null;
  if (source === 'Lista de espera Kinesis' && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    const { count, error: errCuenta } = await admin
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('source', source);
    if (errCuenta) console.error('Supabase count error:', errCuenta.message);
    else if (count !== null) return NextResponse.json({ ok: true, downloadUrl, cupo: count <= CUPOS_KINESIS && Date.now() < CIERRE_KINESIS });
  }
  return NextResponse.json({ ok: true, downloadUrl });
}
