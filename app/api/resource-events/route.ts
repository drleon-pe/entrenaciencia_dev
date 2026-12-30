import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { correo, leerJson, texto } from '@/lib/entrada';

export async function POST(req: Request) {
  const payload = await leerJson(req);
  if (!payload?.event_type || !payload?.resource_title) {
    return NextResponse.json({ ok: false, error: 'invalid_payload' }, { status: 400 });
  }

  const { error } = await supabase.from('resource_events').insert({
    event_type:               texto(payload.event_type, 120),
    resource_title:           texto(payload.resource_title, 120),
    resource_kind:            texto(payload.resource_kind, 200),
    name:                     texto(payload.name, 200),
    email:                    correo(payload.email),
    anonymous_id:             texto(payload.anonymous_id, 200),
    session_id:               texto(payload.session_id, 200),
    utm_source:               texto(payload.utm_source, 200),
    utm_medium:               texto(payload.utm_medium, 200),
    utm_campaign:             texto(payload.utm_campaign, 200),
    utm_content:              texto(payload.utm_content, 200),
    utm_term:                 texto(payload.utm_term, 200),
    first_touch_utm_source:   texto(payload.first_touch_utm_source, 200),
    first_touch_utm_medium:   texto(payload.first_touch_utm_medium, 200),
    first_touch_utm_campaign: texto(payload.first_touch_utm_campaign, 200),
    first_touch_utm_content:  texto(payload.first_touch_utm_content, 200),
    first_touch_utm_term:     texto(payload.first_touch_utm_term, 200),
  });

  if (error) console.error('[resource-events]', error.message);
  return NextResponse.json({ ok: !error });
}
