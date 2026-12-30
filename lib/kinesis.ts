import { createHmac, timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export const FUENTE_KINESIS = 'Lista de espera Kinesis';
/** Las primeras 100 personas que confirman su correo reciben el mes gratis; las demás quedan en lista de espera. */
export const CUPOS_KINESIS = 100;
/** Viernes 15 de enero de 2027, medianoche de Lima. Igual que OFERTA.cierra en app.js. */
export const CIERRE_KINESIS = Date.parse('2027-01-16T00:00:00-05:00');

/** Confirmación por correo: se enciende con KINESIS_CONFIRMAR=1 en Vercel cuando el dominio esté verificado en Resend.
 *  Al encenderla hay que marcar como confirmados a quienes se inscribieron antes y actualizar la pregunta y los términos (ver docs/ESTRUCTURA.md). */
export const confirmaPorCorreo = () => process.env.KINESIS_CONFIRMAR === '1';

/** Cliente con la clave de servicio: solo en el servidor. null si falta la configuración. */
export function clienteServicio() {
  const url = process.env.SUPABASE_URL, clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && clave ? createClient(url, clave, { auth: { persistSession: false } }) : null;
}

// Enlaces del correo: el id del registro con una firma que solo puede crear el servidor. Cada uso tiene su firma:
// el enlace de baja no sirve para confirmar, ni al revés.
type Uso = 'confirmar' | 'baja';
const firma = (id: string, uso: Uso) =>
  createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').update(`kinesis-${uso}:${id}`).digest('base64url');
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const crearToken = (id: string, uso: Uso = 'confirmar') => `${id}.${firma(id, uso)}`;

/** Devuelve el id si la firma es válida; si no, null. */
export function leerToken(t: unknown, uso: Uso = 'confirmar'): string | null {
  if (typeof t !== 'string' || t.length > 120 || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const [id, f, sobra] = t.replace(/\.$/, '').split('.'); // al copiar el enlace puede venir el punto final de la frase
  if (!f || sobra !== undefined || !UUID.test(id)) return null;
  const a = Buffer.from(f), b = Buffer.from(firma(id, uso));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

/** Direcciones que van en cada correo. */
export const enlacesKinesis = (id: string) => ({
  enlace: `https://www.entrenaciencia.com/kinesis/confirmar.html#${crearToken(id)}`,
  baja: `https://www.entrenaciencia.com/kinesis/baja.html#${crearToken(id, 'baja')}`,
  bajaDirecta: `https://www.entrenaciencia.com/api/kinesis-baja?t=${crearToken(id, 'baja')}`,
});

/** Estado de cada registro, para el panel y la descarga. */
export const ESTADOS_KINESIS = { sin_confirmar: 'Sin confirmar', cupo: 'Con cupo', espera: 'En espera', baja: 'De baja' } as const;
export type EstadoKinesis = keyof typeof ESTADOS_KINESIS;
export function estadoKinesis(survey: Record<string, unknown> | null): EstadoKinesis {
  if (survey?.baja) return 'baja';
  if (!survey?.confirmado) return 'sin_confirmar';
  return survey.cupo === true ? 'cupo' : 'espera';
}

/** Límite por conexión. La IP solo se usa en memoria y no se guarda; cada servidor lleva su propia cuenta. */
const pedidos = new Map<string, number[]>();
export function muchosPedidos(req: Request, max = 10, ventana = 600_000): boolean {
  const ip = (req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0] ?? '').trim();
  if (!ip) return false;
  const ya = Date.now(), v = (pedidos.get(ip) ?? []).filter((x) => ya - x < ventana);
  v.push(ya);
  if (pedidos.size > 5000) pedidos.clear();
  pedidos.set(ip, v);
  return v.length > max;
}
