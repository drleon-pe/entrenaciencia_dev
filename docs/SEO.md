# Reglas SEO de entrenaciencia.com

## Antes de crear una página
1. Una página = una intención. Escribe en una frase qué busca la persona.
2. Revisa el mapa. Si otra página ya responde eso, mejora esa.
3. Debe aportar algo que no esté en el sitio. Si no, no se crea.

## URLs
- Siempre https://www.entrenaciencia.com, minúsculas, sin tildes ni ñ, con guiones, sin .html ni barra final.
- Guías en /guias/tema. Producto en /kinesis/tema. Sin fechas ni versiones.
- Una sola versión adaptable a celular y escritorio. Nunca -movil / -escritorio.
- Si una URL cambia: 308 a la nueva, sin cadenas, y se actualizan los enlaces internos.
- Pruebas: fuera de producción. Si no se puede, noindex, y nunca en el sitemap.

## Metadatos (todos únicos)
- title: Tema principal | Entrena con Ciencia. Apunta a 50-60 caracteres (orientación, no límite de Google).
- description: qué ofrece + para quién + acción. Apunta a 120-155 caracteres. Sin promesas de resultados.
- canonical absoluto a sí misma. og:url igual al canonical.
- og:title, og:description, og:image 1200x630 con og:image:alt, og:site_name "Entrena con Ciencia", twitter:card summary_large_image.
- lang="es". Sin hreflang mientras haya un solo idioma.
- Si el texto tiene fecha u oferta, anota el día en que hay que cambiarlo.

## Encabezados y contenido
- Un h1 que diga el tema. h2 para secciones y h3 dentro de un h2. No se eligen por tamaño.
- El texto importante va en el HTML que entrega el servidor, no solo en JavaScript o imágenes.
- Ventanas emergentes, menús y avisos no llevan h1 ni h2.
- Guías: autor con credencial, fecha de actualización, fuentes y aviso de salud.

## Imágenes
- WebP o AVIF, con width y height. alt describe lo que se ve; alt="" si es decorativa.
- La imagen principal no lleva loading="lazy"; las de más abajo, sí.
- Nombres de archivo descriptivos: press-banca-mancuernas.webp.

## Enlaces internos
- Toda página indexable recibe al menos un enlace <a href> desde otra página indexable.
- Las guías enlazan a la calculadora o a Kinesis cuando ayuda, con texto que diga a dónde va.
- Se enlaza a la URL final, no a una que redirige.

## Datos estructurados
- Solo datos visibles y verdaderos. Nada de calificaciones, reseñas, precios o cifras sin fuente.
- `/`: Organization + WebSite + Person del Dr. León (ya puestos). Guías: Article + BreadcrumbList. Perfiles: ProfilePage.
- No usar FAQPage ni SearchAction para ganar espacio: Google ya no los muestra.
- Revisar la galería de Google antes de sumar un tipo.

## Indexación
- Pública y útil: indexable, canonical y sitemap.
- Legal, gracias, panel: noindex, fuera del sitemap y SIN bloquear en robots.txt.
- /api/: bloqueada en robots.txt. robots.txt no protege datos privados: eso lo hace el ingreso.

## Lista de comprobación
- [ ] Responde 200 y no tiene noindex heredado del borrador
- [ ] title, description, h1 y canonical únicos y correctos
- [ ] og:url y og:image usan www.entrenaciencia.com (no vercel.app)
- [ ] El texto principal aparece en "ver código fuente"
- [ ] Recibe y da enlaces internos; ninguno roto
- [ ] JSON-LD sin errores en la prueba de resultados enriquecidos
- [ ] Está en el sitemap con lastmod real
- [ ] Revisada en celular y en Lighthouse
- [ ] Después de publicar: inspeccionar la URL en Search Console y pedir indexación

## Mapa actual (30 dic 2026)
| Dirección | Tema | Estado |
|---|---|---|
| `/` | App de entrenamiento y nutrición (Kinesis) | Indexable, en el sitemap |
| `/kinesis` | La misma página | canonical a `/` |
| `/app` | La misma página, para el bio y los anuncios | canonical a `/` |
| `/dr-gonzalo-leon` | Quién es el Dr. Gonzalo León (ProfilePage + Person) | Indexable, en el sitemap. Archivo: `app/dr-gonzalo-leon.html` |
| `/kinesis/legal.html` | Términos y privacidad | noindex |
| `/neurociencia`, `/calculadora`, `/vsl` y pagos antiguos | Curso y calculadora | Suspendidas: redirección temporal a `/` |
| `/guiaperderpeso`, `/guiaproteina` | Guías en PDF | Abiertas, no indexan |

Ideas para crecer, una intención por página: `/guias/perder-grasa`, `/guias/proteina`, `/equipo`.

## Fechas que vencen
- **16 ene 2027:** cierran los cupos. Cambiar la description y og:description de `/`, que hablan de reservar cupo.
- **1 feb 2027:** sale la app. Cambiar textos de lanzamiento y evaluar los datos estructurados de la app con precio y calificaciones reales.

## Buscadores con IA (AEO, GEO, AIO)
- `app/llms.txt` se publica en `/llms.txt`. Es un resumen; ningún buscador garantiza que lo lea. Si cambia una fecha, la oferta o una función, se cambia también ahí.
- `FAQPage` lo arma `scripts/preparar-kinesis.py` con las preguntas visibles. No se escribe a mano.
- `MobileApplication` describe la app. Sin calificaciones ni precio hasta que existan de verdad.
- Cada pregunta nueva se responde en la primera frase, con las palabras que usa la gente.
- El 16 de enero y el 1 de febrero de 2027 hay que actualizar la página, `llms.txt` y `MobileApplication`.
