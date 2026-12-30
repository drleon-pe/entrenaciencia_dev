# Cómo está armado el sitio y cómo se publica

## Dónde vive cada cosa
| Qué | Dónde |
|---|---|
| Landing de Kinesis (se edita aquí) | `ecc-landing/app/`: `index.html`, `legal.html`, `app.css`, `app.js`, `medicion.js`, `img/` |
| Sitio publicado (Next.js) | repo `drleon-pe/entrenaciencia_dev`, rama `main`, carpeta `public/kinesis/` |
| Demo | mismo repo, rama `demo`, carpeta `public/app/` |
| Formularios y visitas | `app/api/*`; toda entrada se valida en `lib/entrada.ts` |
| Portada, curso y calculadora anteriores | rama `respaldo-pagina-principal` |

## Publicar en producción
1. Probar en local: `http://localhost:8130/app/`.
2. Copiar `main` a una carpeta aparte (`git worktree add`). **Nunca fusionar `demo` en `main`**: tiene cambios sin aprobar.
3. `python3 scripts/preparar-kinesis.py <carpeta>`: cambia rutas, pone el dominio real, quita el noindex, copia solo las imágenes usadas y estas guías.
4. Si cambió `app.css` o `app.js`, subir el número `?v=` en los HTML.
5. `next build`, `next start` y revisar `/`, `/kinesis`, `/robots.txt`, `/sitemap.xml` y el formulario.
6. Pedir aprobación, publicar y comparar lo publicado con lo local.

## Sumar una página
1. Elegir la dirección con `SEO.md`.
2. Crearla en el repo del sitio y agregar título, descripción, canonical, h1 y tarjeta para compartir.
3. Sumarla a `public/sitemap.xml` y enlazarla desde otra página.
4. Agregar la medición (`MEDICION.md`) y pasar la lista de `SEGURIDAD.md` si tiene formulario.

## Reabrir curso o calculadora
Quitar su dirección de `redirects()` en `next.config.ts` y volver a su rewrite. Para la calculadora, además, `CALCULADORA_ACTIVA` en `lib/entrada.ts`, después de cumplir lo que pide su comentario.

## La fecha de cierre de cupos está en tres lugares
El script de la franja en `index.html`, `OFERTA.cierra` en `app.js` y `CIERRE_KINESIS` en `lib/kinesis.ts`. También se menciona en `legal.html`.

## Cómo se asigna un cupo
**La confirmación por correo está encendida desde el 30 dic 2026.** Para apagarla, quitar `KINESIS_CONFIRMAR` en Vercel y volver a publicar; el cupo pasa a ir por orden de inscripción. Lo que necesita:
- Los correos salen de `kinesis@correo.entrenaciencia.com`, ya verificado para enviar en Resend (cuenta luisfontenoyl). La app usa la misma cuenta para sus códigos de acceso y comparten el límite diario.
- Poner en Vercel `RESEND_API_KEY_KINESIS` (clave de esa cuenta, solo para enviar) y `KINESIS_CONFIRMAR=1`.
- Marcar como confirmados a quienes ya estaban inscritos (`survey.confirmado` = su `created_at`, `survey.cupo`).
- Decir en la pregunta "¿Qué pasa después de reservar mi cupo?" y en `legal.html` que hay que abrir el enlace del correo.

Con la confirmación encendida:
1. `/api/subscribe` guarda el registro y envía un enlace firmado con Resend.
2. `confirmar.html` llama a `/api/kinesis-confirmar`, que anota la fecha y asigna el cupo a las primeras 100 personas que confirman.
3. Un mismo correo puede pedir el enlace hasta 5 veces, con 2 minutos entre cada una.

Necesita en Vercel `RESEND_API_KEY_KINESIS` y `SUPABASE_SERVICE_ROLE_KEY`, y el dominio verificado en Resend. Si se cambia la clave de servicio, los enlaces ya enviados dejan de funcionar.

## Registros de Kinesis sin confirmar
- Todo registro se guarda al enviar el formulario, aunque la persona nunca confirme. Estados: sin confirmar, con cupo, en espera y de baja (`estadoKinesis` en `lib/kinesis.ts`).
- Se ven y se descargan en `/data/kinesis`, con la clave del panel.
- Recordatorios: `app/api/kinesis-recordar`, una vez al día (`vercel.json`). El primero, un día después; el segundo, en los 3 días previos al cierre. Nunca más de dos. Se encienden con `KINESIS_RECORDAR=1` y necesitan `CRON_SECRET` en Vercel.
- Baja: `baja.html` y `app/api/kinesis-baja`. **Todo correo futuro (lanzamiento incluido) debe excluir a quien tenga `survey.baja`.**
