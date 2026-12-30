import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { leerSesion, panelConfigurado } from '@/lib/panel/sesion';
import { esEstado, leerListaKinesis } from '@/lib/panel/kinesis';
import { CUPOS_KINESIS, ESTADOS_KINESIS, type EstadoKinesis } from '@/lib/kinesis';

const ORDEN: EstadoKinesis[] = ['sin_confirmar', 'cupo', 'espera', 'baja'];
const COLOR: Record<EstadoKinesis, string> = {
  sin_confirmar: 'bg-[#FFF3D6] text-[#6B4700]', cupo: 'bg-[#DDF5E6] text-[#0B5A33]', espera: 'bg-[#E1F1F8] text-[#01506B]', baja: 'bg-[#ECEFF2] text-[#46545F]',
};
const fecha = (f: string) => (f ? new Date(f).toLocaleString('es-PE', { timeZone: 'America/Lima', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

export default async function ListaKinesis({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  await connection();
  if (!panelConfigurado() || !(await leerSesion())) redirect('/data/login');
  const { estado } = await searchParams, ver = esEstado(estado) ? estado : null;
  const todas = await leerListaKinesis().catch((e) => { console.error('[panel] lista kinesis', e); return null; });
  const n = (e: EstadoKinesis) => todas?.filter((f) => f.estado === e).length ?? 0;
  const filas = (todas ?? []).filter((f) => !ver || f.estado === ver);
  const boton = 'inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold';

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#01506B] underline-offset-4 [&_a]:underline">
        <a href="/data">Volver al panel</a><a href="/data/kinesis/resultados">Ver resultados de la página</a>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-bold">Lista de Kinesis</h1>
        {!!filas.length && <a href={`/api/data/kinesis${ver ? `?estado=${ver}` : ''}`} className={`${boton} bg-[#0B1F2C] text-white`}>Descargar {ver ? ESTADOS_KINESIS[ver].toLowerCase() : 'todos'}</a>}
      </div>
      {!todas ? <p className="mt-6" role="alert">No se pudo leer la lista. Recarga la página en unos segundos.</p> : (
        <>
          <div role="navigation" aria-label="Estado" className="mt-6 flex flex-wrap gap-2">
            {[null, ...ORDEN].map((e) => (
              <a key={e ?? 'todos'} href={e ? `/data/kinesis?estado=${e}` : '/data/kinesis'} aria-current={ver === e ? 'page' : undefined}
                className={`${boton} gap-2 border ${ver === e ? 'border-[#0B1F2C] bg-[#0B1F2C] text-white' : 'border-[#d5e0e7] bg-white text-[#0B1F2C]'}`}>
                {e ? ESTADOS_KINESIS[e] : 'Todos'}<span className="tabular-nums">{e === 'cupo' ? `${n(e)} de ${CUPOS_KINESIS}` : e ? n(e) : todas.length}</span>
              </a>
            ))}
          </div>
          {filas.length ? (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e3ebf0] bg-white" tabIndex={0} role="region" aria-label="Inscritos">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#e3ebf0] text-[#3e5260]"><tr>{['Nombre', 'Correo', 'Estado', 'País', 'Origen', 'Inscripción', 'Recordatorios'].map((t) => <th key={t} scope="col" className="px-4 py-3 font-semibold">{t}</th>)}</tr></thead>
                <tbody>
                  {filas.map((f) => (
                    <tr key={f.id} className="border-b border-[#eef3f6] last:border-0">
                      <td className="px-4 py-3">{f.nombre}</td><td className="px-4 py-3 font-medium">{f.correo}</td>
                      <td className="px-4 py-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${COLOR[f.estado]}`}>{ESTADOS_KINESIS[f.estado]}</span></td>
                      <td className="px-4 py-3">{f.pais}</td><td className="px-4 py-3">{f.origen}</td><td className="whitespace-nowrap px-4 py-3">{fecha(f.fecha)}</td><td className="px-4 py-3 tabular-nums">{f.recordatorios}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="mt-6 text-[#3e5260]">Todavía no hay nadie en este grupo.</p>}
        </>
      )}
    </main>
  );
}
