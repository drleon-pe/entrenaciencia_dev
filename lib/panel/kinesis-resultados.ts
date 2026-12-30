import { readFileSync } from 'fs';
import { CIERRE_KINESIS, CUPOS_KINESIS, FUENTE_KINESIS, clienteServicio, estadoKinesis } from '@/lib/kinesis';
import { DOMINIO_DEMO, MACRO_SIN_REEMPLAZAR, ROBOT_UA, canal, dispositivo, equipo, limpiar, nombreAnuncio, nombreCampana, plataforma, type Fila } from './datos';

// Resultados de la página de Kinesis, para el panel /data/kinesis. Solo salen totales: ni nombres ni correos.
// La unidad es la PERSONA (anonymous_id): si entra tres veces, cuenta una. Los eventos los envía public/kinesis/medicion.js.

/** Kinesis pasó a ser la página principal el 30 dic 2026, 13:41 de Lima. Antes, "/" era otra página. */
export const INICIO_KINESIS = Date.parse('2026-12-30T13:41:00-05:00');
const RUTAS = ['/', '/app', '/app/ig', '/app/tt', '/kinesis'], RUTAS_CORREO = ['/kinesis/confirmar.html', '/kinesis/baja.html'];
/** Secciones de la página, en orden (id del HTML → nombre). */
const SECCIONES: [string, string][] = [
  ['inicio', 'Inicio'], ['entrenamiento', 'Entrenamiento'], ['nutricion', 'Nutrición'], ['coach', 'Coach'],
  ['aprende', 'Aprende'], ['dia', 'Un día con Kinesis'], ['reserva', 'Reserva tu cupo'], ['preguntas', 'Preguntas frecuentes'],
];
/** De dónde se esperan visitas: países de habla hispana y Estados Unidos. */
const PAISES = new Set('AR BO CL CO CR CU DO EC ES GT HN MX NI PA PE PR PY SV US UY VE'.split(' '));
const DIA = 86_400_000;
const s = (v: unknown) => (typeof v === 'string' ? v : '');
const diaLima = (t: number) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Lima' });

export type DatosCrudos = { visitas: Fila[]; eventos: Fila[]; inscritos: Fila[] };

/** Trae todas las filas de un rango (Supabase entrega hasta 1000 por pedido). */
async function leer(desde: number, hasta: number): Promise<DatosCrudos> {
  // Solo en desarrollo: KINESIS_FIXTURE apunta a un JSON con { visitas, eventos, inscritos }.
  if (process.env.NODE_ENV !== 'production' && process.env.KINESIS_FIXTURE) {
    const f = JSON.parse(readFileSync(process.env.KINESIS_FIXTURE, 'utf8')) as DatosCrudos;
    const en = (x: Fila) => Date.parse(s(x.created_at)) >= desde && Date.parse(s(x.created_at)) < hasta;
    return { visitas: f.visitas.filter(en), eventos: f.eventos.filter(en), inscritos: f.inscritos };
  }
  const db = clienteServicio();
  if (!db) throw new Error('Falta la configuración de Supabase');
  const a = new Date(desde).toISOString(), b = new Date(hasta).toISOString();
  const UTM = 'utm_source, utm_medium, utm_campaign, utm_content, utm_term, first_touch_utm_source';
  const todas = async (tabla: string, columnas: string, filtro: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const filas: Fila[] = [];
    for (let i = 0; ; i += 1000) {
      const { data, error } = await filtro(db.from(tabla).select(columnas)).order('created_at').order('id').range(i, i + 999);
      if (error) throw new Error(`${tabla}: ${error.message}`);
      filas.push(...(data as Fila[]));
      if (data.length < 1000) return filas;
    }
  };
  const [visitas, eventos, inscritos] = await Promise.all([
    todas('page_views', `created_at, anonymous_id, session_id, path, referrer, user_agent, country, ${UTM}`, (q) => q.gte('created_at', a).lt('created_at', b).in('path', [...RUTAS, ...RUTAS_CORREO])),
    todas('resource_events', `created_at, anonymous_id, session_id, event_type, resource_kind, ${UTM}`, (q) => q.gte('created_at', a).lt('created_at', b).eq('resource_title', 'Landing Kinesis')),
    // La lista va completa: los cupos ocupados no dependen del periodo elegido.
    todas('leads', `id, created_at, anonymous_id, survey, ${UTM}`, (q) => q.eq('source', FUENTE_KINESIS)),
  ]);
  return { visitas, eventos, inscritos };
}

type Persona = {
  primera: number; origen: Fila; pais: string; aparato: string; sesiones: Set<string>; hasta: number; preguntas: Set<string>;
  oferta: boolean; abrio: boolean; inscrito: boolean; confirmado: boolean;
};

/** Visita automática: en menos de 10 segundos en total recorre 4 secciones o más, a menos de un segundo cada una. */
function aVelocidadDeMaquina(todos: Fila[]) {
  const eventos = todos.filter((e) => e.event_type !== 'salida'); // cerrar la pestaña más tarde no cambia cómo la recorrió
  if (!eventos.length) return false;
  const t = eventos.map((e) => Date.parse(s(e.created_at))), vistas = new Map<string, number>();
  if (Math.max(...t) - Math.min(...t) >= 10_000) return false;
  eventos.forEach((e, i) => { const k = s(e.resource_kind); if (e.event_type === 'seccion_ver' && k !== 'inicio' && !vistas.has(k)) vistas.set(k, t[i]); });
  const v = [...vistas.values()];
  return v.length >= 4 && (Math.max(...v) - Math.min(...v)) / (v.length - 1) < 1000;
}

/** Cálculo puro de un periodo, separado de la lectura para poder probarlo. */
export function calcular({ visitas, eventos, inscritos }: DatosCrudos, desde: number, hasta: number) {
  const en = (x: Fila) => { const t = Date.parse(s(x.created_at)); return t >= desde && t < hasta; };
  const V = visitas.filter(en), E = eventos.filter(en), L = inscritos.filter(en);
  const id = (x: Fila) => s(x.anonymous_id) || (x.id ? `registro:${s(x.id)}` : '');

  // --- A quién no se cuenta ---
  const deEquipo = new Set<string>(), robots = new Set<string>(), delCorreo = new Set<string>(), vistos = new Set<string>();
  const actuo = new Set([...L.map(id), ...E.filter((e) => /^(cta_click|lista_abre|lista_espera)$/.test(s(e.event_type))).map(id)]);
  for (const x of [...V, ...E, ...L]) if (equipo().some((p) => id(x).startsWith(p))) deEquipo.add(id(x));
  for (const v of V) {
    const i = id(v), ua = s(v.user_agent), ref = s(v.referrer), src = limpiar(v.utm_source);
    if (ref.includes(DOMINIO_DEMO)) deEquipo.add(i);
    if (ROBOT_UA.test(ua) || /GoogleOther|Google-|Lighthouse|moto g power \(2022\)/i.test(ua) || MACRO_SIN_REEMPLAZAR.test([v.utm_source, v.utm_medium, v.utm_campaign, v.utm_content, v.utm_term].map(s).join('|'))) robots.add(i);
    // Revisores de enlaces de Meta y TikTok: abren el enlace del bio desde otro país, o el de Instagram desde facebook.com, y no tocan nada.
    else if (src && !actuo.has(i) && (!PAISES.has(s(v.country).toUpperCase()) || (src === 'instagram' && limpiar(v.utm_medium) === 'bio' && /\/\/([a-z]+\.)?facebook\.com/.test(ref)))) robots.add(i);
    // Quien entra directo a confirmar su correo en otro navegador ya se contó cuando se inscribió.
    if (!vistos.has(i)) { vistos.add(i); if (RUTAS_CORREO.includes(s(v.path)) && !actuo.has(i)) delCorreo.add(i); }
  }
  const porPersona = new Map<string, Fila[]>();
  for (const e of E) if (id(e)) porPersona.set(id(e), [...(porPersona.get(id(e)) ?? []), e]);
  for (const [i, suyos] of porPersona) if (!actuo.has(i) && aVelocidadDeMaquina(suyos)) robots.add(i);
  for (const l of L) robots.delete(id(l)); // nunca se descarta a quien se inscribió
  const vale = (x: Fila) => { const i = id(x); return Boolean(i) && !deEquipo.has(i) && !robots.has(i) && !delCorreo.has(i); };

  // --- Personas ---
  const P = new Map<string, Persona>();
  const persona = (x: Fila) => {
    let p = P.get(id(x));
    if (!p) P.set(id(x), p = {
      primera: Date.parse(s(x.created_at)), origen: x, pais: '', aparato: '', sesiones: new Set(), hasta: 0, preguntas: new Set(),
      oferta: false, abrio: false, inscrito: false, confirmado: false,
    });
    if (s(x.session_id)) p.sesiones.add(s(x.session_id));
    return p;
  };
  for (const v of V) if (vale(v) && RUTAS.includes(s(v.path))) {
    const p = persona(v);
    p.pais ||= s(v.country).toUpperCase();
    p.aparato ||= dispositivo(s(v.user_agent), '');
  }
  const conocidas = new Map(SECCIONES), clics = new Map<string, number>(), preguntas = new Map<string, number>();
  for (const e of E) {
    const tipo = s(e.event_type), que = s(e.resource_kind);
    if (!vale(e) || !(/^(cta_click|lista_abre|lista_espera|faq_abrir)$/.test(tipo) || (tipo === 'seccion_ver' && conocidas.has(que)))) continue;
    const p = persona(e); // si se perdió el aviso de entrada, la persona se cuenta igual
    p.primera = Math.min(p.primera, Date.parse(s(e.created_at)));
    if (tipo === 'seccion_ver') p.hasta = Math.max(p.hasta, SECCIONES.findIndex(([k]) => k === que));
    if (tipo === 'lista_abre' || tipo === 'lista_espera') p.abrio = true;
    if (tipo === 'faq_abrir' && !p.preguntas.has(que)) { p.preguntas.add(que); preguntas.set(que, (preguntas.get(que) ?? 0) + 1); }
    if (tipo === 'cta_click') {
      const [donde, ...texto] = que.split(' · ');
      const nombre = `${conocidas.get(donde) ?? donde.replace(/^./, (c) => c.toUpperCase())}: ${texto.join(' · ').replace(/\ben(?=App Store|Google Play)/, 'en ')}`;
      clics.set(nombre, (clics.get(nombre) ?? 0) + 1);
    }
  }
  // Inscripción y confirmación salen de la lista real, no de los avisos del navegador: así cuadran con la sección Inscritos.
  for (const l of L) if (vale(l)) {
    const p = persona(l), d = (l.survey ?? {}) as Record<string, unknown>;
    p.inscrito = true;
    if (d.confirmado) p.confirmado = true;
    p.pais ||= s(d.pais_codigo).toUpperCase();
  }
  // Quien llega a una sección pasó por las anteriores, aunque el salto o la velocidad no dejaran registrarlas.
  const OFERTA = SECCIONES.findIndex(([k]) => k === 'reserva');
  // Cada paso incluye al siguiente: quien abrió el formulario desde la cabecera también conoció la oferta.
  for (const p of P.values()) { p.abrio ||= p.inscrito; p.oferta = p.abrio || p.hasta >= OFERTA; }

  const G = [...P.values()], n = G.length, cuantos = (f: (p: Persona) => boolean) => G.filter(f).length;
  const orden = (m: Map<string, number>) => [...m].map(([nombre, x]) => ({ nombre, n: x })).sort((a, b) => b.n - a.n);
  const grupos = (f: (p: Persona) => string) => {
    const m = new Map<string, { nombre: string; n: number; confirmados: number }>();
    for (const p of G) {
      const k = f(p) || 'Sin dato', g = m.get(k) ?? { nombre: k, n: 0, confirmados: 0 };
      g.n++; if (p.confirmado) g.confirmados++;
      m.set(k, g);
    }
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 12);
  };
  const dias = new Map<string, { n: number; confirmados: number }>();
  for (let t = desde; t < hasta; t += DIA) dias.set(diaLima(t), { n: 0, confirmados: 0 });
  for (const p of G) {
    const k = diaLima(p.primera), d = dias.get(k) ?? { n: 0, confirmados: 0 };
    d.n++; if (p.confirmado) d.confirmados++;
    dias.set(k, d);
  }
  return {
    visitantes: n, inscritos: cuantos((p) => p.inscrito), confirmados: cuantos((p) => p.confirmado), bajaron: cuantos((p) => p.hasta > 0),
    pasos: [
      { nombre: 'Visitaron la página', n }, { nombre: 'Vieron la oferta', n: cuantos((p) => p.oferta) }, { nombre: 'Abrieron el formulario', n: cuantos((p) => p.abrio) },
      { nombre: 'Se inscribieron', n: cuantos((p) => p.inscrito) }, { nombre: 'Confirmaron su correo', n: cuantos((p) => p.confirmado) },
    ],
    dias: [...dias].sort(([a], [b]) => a.localeCompare(b)).map(([dia, d]) => ({ dia, ...d })),
    secciones: SECCIONES.map(([, nombre], i) => ({ nombre, n: cuantos((p) => p.hasta >= i) })),
    clics: orden(clics).slice(0, 8), preguntas: orden(preguntas).slice(0, 8),
    grupos: {
      Origen: grupos((p) => canal(p.origen).replace(/^TikTok$/, 'TikTok orgánico')),
      Campaña: grupos((p) => (plataforma(p.origen) ? nombreCampana(p.origen) : limpiar(p.origen.utm_campaign)) || 'Sin campaña'),
      Anuncio: grupos((p) => (plataforma(p.origen) ? nombreAnuncio(p.origen) : limpiar(p.origen.utm_content)) || 'Sin anuncio'),
      Dispositivo: grupos((p) => p.aparato),
      País: grupos((p) => p.pais),
      Visitante: grupos((p) => (p.sesiones.size > 1 ? 'Volvió otra vez' : 'Vino una vez')),
    },
    excluidos: { equipo: deEquipo.size, robots: [...robots].filter((i) => !deEquipo.has(i)).length },
  };
}

/** Resultados del periodo [desde, hasta) y del periodo anterior de igual duración, si ya existía la página. */
export async function leerResultados(desdePedido: number, hastaPedido: number) {
  const ahora = Date.now(), desde = Math.max(desdePedido, INICIO_KINESIS), hasta = Math.max(desde, Math.min(hastaPedido, ahora));
  // Un periodo abierto (incluye hoy) se compara con días enteros hacia atrás, cortado a la misma hora.
  const corre = hastaPedido > ahora ? Math.max(1, Math.ceil((ahora - desdePedido) / DIA)) * DIA : hastaPedido - desdePedido;
  const antes = desdePedido - corre, hayAntes = antes >= INICIO_KINESIS;
  const crudos = await leer(hayAntes ? antes : desde, hasta);
  return {
    desde, hasta, ahora, inicio: INICIO_KINESIS, cierre: CIERRE_KINESIS,
    actual: calcular(crudos, desde, hasta), anterior: hayAntes ? calcular(crudos, antes, hasta - corre) : null,
    cupos: { ocupados: crudos.inscritos.filter((l) => estadoKinesis((l.survey ?? {}) as Record<string, unknown>) === 'cupo').length, total: CUPOS_KINESIS },
  };
}
export type ResultadosKinesis = Awaited<ReturnType<typeof leerResultados>>;
