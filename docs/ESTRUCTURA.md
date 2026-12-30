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
El script de la franja en `index.html`, `OFERTA.cierra` en `app.js` y `CIERRE_KINESIS` en `app/api/subscribe/route.ts`. También se menciona en `legal.html`.
