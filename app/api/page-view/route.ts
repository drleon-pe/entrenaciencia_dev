import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { leerJson, texto } from '@/lib/entrada';

export async function POST(req: NextRequest) {
  const payload = await leerJson(req);
  if (!payload?.anonymous_id) {
    return NextResponse.json({ ok: false, error: 'missing_anonymous_id' }, { status: 400 });
  }

  // Vercel injects geo headers automatically when deployed
  const country = req.headers.get('x-vercel-ip-country') || null;

  const { error } = await supabase.from('page_views').insert({
    anonymous_id:             texto(payload.anonymous_id, 120),
    session_id:               texto(payload.session_id, 200),
    path:                     texto(payload.path, 200),
    referrer:                 texto(payload.referrer, 500),
    user_agent:               texto(payload.user_agent, 500),
    country,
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

  if (error) console.error('[page-view]', error.message);
  return NextResponse.json({ ok: !error });
}
