import { ESTADOS_KINESIS, FUENTE_KINESIS, clienteServicio, estadoKinesis, type EstadoKinesis } from '@/lib/kinesis';

export interface InscritoKinesis {
  id: string; fecha: string; nombre: string; correo: string; pais: string; origen: string; campana: string;
  estado: EstadoKinesis; confirmado: string; recordatorios: number;
}

export const esEstado = (v: unknown): v is EstadoKinesis => typeof v === 'string' && Object.hasOwn(ESTADOS_KINESIS, v);

/** Todos los registros de la lista de Kinesis, del más nuevo al más antiguo. */
export async function leerListaKinesis(): Promise<InscritoKinesis[]> {
  const admin = clienteServicio();
  if (!admin) throw new Error('Falta la configuración de Supabase');
  const filas: InscritoKinesis[] = [];
  for (let desde = 0; ; desde += 1000) { // Supabase entrega hasta 1000 por pedido
    const { data, error } = await admin.from('leads').select('id, created_at, name, email, survey, utm_source, utm_campaign')
      .eq('source', FUENTE_KINESIS).order('created_at', { ascending: false }).order('id').range(desde, desde + 999);
    if (error) throw new Error(error.message);
    for (const f of data) {
      const s = (f.survey ?? {}) as Record<string, unknown>;
      filas.push({
        id: f.id, fecha: f.created_at, nombre: f.name ?? '', correo: f.email, pais: String(s.pais ?? ''),
        origen: f.utm_source ?? 'directo', campana: f.utm_campaign ?? '', estado: estadoKinesis(s),
        confirmado: String(s.confirmado ?? ''), recordatorios: Number(s.recordatorios) || 0,
      });
    }
    if (data.length < 1000) return filas;
  }
}
