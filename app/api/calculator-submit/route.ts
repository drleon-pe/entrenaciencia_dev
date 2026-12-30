import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { sendCalculatorReport } from '@/lib/email/send';
import { CALCULADORA_ACTIVA, correo, leerJson, reporteSeguro, texto } from '@/lib/entrada';

export const runtime = 'nodejs';

function calorieBracket(cal: number): string {
  if (cal < 1500) return '<1500';
  if (cal < 2000) return '1500-2000';
  if (cal < 2500) return '2000-2500';
  return '2500+';
}

export async function POST(req: Request) {
  if (!CALCULADORA_ACTIVA) return NextResponse.json({ ok: false, error: 'suspendida' }, { status: 410 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const payload = (await leerJson(req)) as Record<string, any> | null;
  const name = texto(payload?.name, 80);
  const email = correo(payload?.email);

  if (!payload || !name || !email) {
    return NextResponse.json({ ok: false, error: 'invalid_payload' }, { status: 400 });
  }

  const { flags } = payload;
  // Si los datos no son válidos se guarda el contacto, pero no se calcula ni se envía nada.
  const reporte = reporteSeguro(payload.inputs);
  const inputs = reporte?.inputs, result = reporte?.result;
  const obstacle = texto(payload.obstacle, 200);
  const warnings = Array.isArray(payload.warnings) ? payload.warnings.map((w) => texto(w, 40)).filter(Boolean).slice(0, 12) : null;

  const tracking = {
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
  };

  const [submissionResult, leadResult] = await Promise.all([
    supabase.from('calculator_submissions').insert({
      name,
      email,
      units:                    inputs?.units ?? null,
      sex:                      inputs?.sex ?? null,
      age:                      inputs?.age ?? null,
      weight_kg:                inputs?.weight ?? null,
      height_cm:                inputs?.height ?? null,
      activity_level:           inputs?.activity ?? null,
      goal:                     inputs?.goal ?? null,
      macro_split:              inputs?.macroSplit ?? null,
      bmr:                      result?.bmr ?? null,
      tdee:                     result?.tdee ?? null,
      calories:                 result?.calories ?? null,
      calorie_bracket:          result?.calories ? calorieBracket(result.calories) : null,
      protein_g:                result?.protein ?? null,
      carbs_g:                  result?.carbs ?? null,
      fat_g:                    result?.fat ?? null,
      obstacle:                 obstacle ?? null,
      warnings:                 warnings,
      flag_medical:             flags?.medical === true,
      flag_medications:         flags?.medications === true,
      flag_weight_change:       flags?.weightChange === true,
      flag_eating_control:      flags?.eatingControl === true,
      flag_pregnancy_lactation: flags?.pregnancyLactation === true,
      flag_restrictive_diet:    flags?.restrictiveDiet === true,
      disclaimer_accepted:      flags?.disclaimerAccepted === true,
      ...tracking,
    }),

    supabase.from('leads').insert({
      name,
      email,
      whatsapp:  null,
      source:    'Calculadora',
      ...tracking,
    }),
  ]);

  if (submissionResult.error) console.error('[calculator-submit] submission:', submissionResult.error.message);
  if (leadResult.error) console.error('[calculator-submit] lead:', leadResult.error.message);

  if (submissionResult.error && leadResult.error) {
    return NextResponse.json({ ok: false, error: 'database_error' }, { status: 500 });
  }

  // Send the personalized report (HTML email + PDF attachment).
  // Failures are logged inside sendCalculatorReport; we never fail the response on email errors —
  // the wizard already shows the success screen optimistically.
  if (result && inputs) {
    await sendCalculatorReport({
      to:    email,
      name,
      inputs,
      result,
    }).catch((err) => console.error('[calculator-submit] email send threw:', err));
  }

  return NextResponse.json({ ok: true });
}
