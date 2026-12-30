import { NextResponse } from 'next/server';
import { renderCalculatorReportPdf } from '@/lib/email/templates/CalculatorReport.pdf';
import { CALCULADORA_ACTIVA, leerJson, reporteSeguro, texto } from '@/lib/entrada';

export const runtime = 'nodejs';
export const maxDuration = 60; // Chromium cold-start needs up to ~30s on Vercel

// Returns the personalized PDF as a download. Used by the wizard to let users
// (and the client team) inspect their report immediately after submitting —
// the report email pipeline still runs separately in /api/calculator-submit.
export async function POST(req: Request) {
  if (!CALCULADORA_ACTIVA) return NextResponse.json({ ok: false, error: 'suspendida' }, { status: 410 });
  const payload = await leerJson(req);
  const name = texto(payload?.name, 80);
  const reporte = reporteSeguro(payload?.inputs); // el resultado se calcula en el servidor

  if (!name || !reporte) {
    return NextResponse.json({ ok: false, error: 'invalid_payload' }, { status: 400 });
  }

  try {
    const pdf = await renderCalculatorReportPdf({
      name,
      ...reporte,
    });
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type':        'application/pdf',
        'Content-Disposition': 'attachment; filename="reporte-entrenaconciencia.pdf"',
        'Cache-Control':       'no-store',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[calculator-report-pdf] render failed:', msg);
    return NextResponse.json({ ok: false, error: 'render_failed' }, { status: 500 });
  }
}
