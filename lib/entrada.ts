// Validación de lo que llega de internet. Nada que mande el navegador se usa sin pasar por aquí.
import {
  activityLabels, goalLabels, macroSplitLabels, calculateCalories,
  type ActivityLevel, type CalcResult, type Goal, type MacroSplit,
} from '@/lib/calorieCalculator';
import type { ReportInputs } from '@/lib/email/templates/sections';

/** Calculadora suspendida el 30 dic 2026. Antes de reabrirla: límite de envíos por persona y permiso para datos de salud. */
export const CALCULADORA_ACTIVA: boolean = false;

const CONTROL = /[\u0000-\u001f\u007f]/g;

/** Texto limpio y con largo máximo; null si no hay nada útil. */
export const texto = (v: unknown, max: number): string | null =>
  typeof v === 'string' ? v.replace(CONTROL, ' ').trim().slice(0, max) || null : null;

export function correo(v: unknown): string | null {
  const c = texto(v, 254);
  return c && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(c) ? c : null;
}

/** Texto seguro dentro de HTML. */
export const escaparHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Lee JSON con tamaño máximo. null si no es un objeto JSON válido. */
export async function leerJson(req: Request, max = 16_000): Promise<Record<string, unknown> | null> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return null;
  const crudo = await req.text();
  if (crudo.length > max) return null;
  try {
    const v = JSON.parse(crudo);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch { return null; }
}

const numero = (v: unknown, min: number, max: number): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;
const tiene = (o: object, k: unknown): boolean =>
  (typeof k === 'string' || typeof k === 'number') && Object.prototype.hasOwnProperty.call(o, k);

/** Datos de la calculadora validados, con el resultado calculado aquí: el que manda el navegador no se usa. */
export function reporteSeguro(v: unknown): { inputs: ReportInputs; result: CalcResult } | null {
  if (!v || typeof v !== 'object') return null;
  const i = v as Record<string, unknown>;
  const age = numero(i.age, 1, 120), weight = numero(i.weight, 20, 500), height = numero(i.height, 80, 260);
  if (age === null || weight === null || height === null) return null;
  if (i.sex !== 'male' && i.sex !== 'female') return null;
  if (!tiene(activityLabels, i.activity) || !tiene(goalLabels, i.goal)) return null;
  const inputs: ReportInputs = {
    sex: i.sex, age, weight, height,
    activity: Number(i.activity) as ActivityLevel,
    goal: i.goal as Goal,
    macroSplit: (tiene(macroSplitLabels, i.macroSplit) ? i.macroSplit : 'balanced') as MacroSplit,
    ...(i.proteinLevel === 'high' || i.proteinLevel === 'standard' ? { proteinLevel: i.proteinLevel } : {}),
    units: i.units === 'imperial' ? 'imperial' : 'metric',
    pregnancyLactation: i.pregnancyLactation === true,
  };
  const result = calculateCalories(inputs);
  return 'blocked' in result ? null : { inputs, result };
}
