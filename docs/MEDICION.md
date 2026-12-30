# Medición y píxeles

Kinesis mide con `medicion.js`. Solo funciona en entrenaciencia.com: ni en local ni en el demo.

| Herramienta | Identificador |
|---|---|
| Google Analytics 4 | `G-886ZK53GJD` |
| Meta Pixel | `2069598364433552` |
| TikTok Pixel | `D7VLMO3C77U44OJJ0RN0` |
| Base propia (Supabase) | tablas `page_views` y `resource_events`, `resource_title` = "Landing Kinesis" |

## Eventos de Kinesis
| Qué pasa | Base propia | GA4 | Meta | TikTok |
|---|---|---|---|---|
| Ve la página | visita | page_view | PageView, ViewContent | page, ViewContent |
| Toca un botón | `cta_click` | `cta_click` | no | no |
| Abre el formulario | `lista_abre` | `lista_abre` | `AbreLista` | no |
| Se inscribe (falta confirmar) | `lista_espera` | `generate_lead` | `Lead` | `SubmitForm` |
| Confirma su correo | `lista_confirma` | `lista_confirma` | `ConfirmaCorreo` | `ConfirmaCorreo` |

**Anuncios para quien no confirmó:** público con `Lead` (Meta) o `SubmitForm` (TikTok) de Kinesis, excluyendo `ConfirmaCorreo`. No se suben correos: la política de privacidad lo prohíbe.

| Otros | Base propia | GA4 | Meta | TikTok |
|---|---|---|---|---|
| Ve una sección, abre una pregunta, sale | `seccion_ver`, `faq_abrir`, `salida` | solo `faq_abrir` | no | no |

## Enlaces del bio
| Enlace | Se registra como |
|---|---|
| `entrenaciencia.com/app/ig` | utm_source=instagram, utm_medium=bio |
| `entrenaciencia.com/app/tt` | utm_source=tiktok, utm_medium=bio |

Para sumar otra red: agregarla en `medicion.js` y en los rewrites de `next.config.ts`.

## Reglas
1. Nunca enviar a Google, Meta o TikTok el nombre, el correo ni datos de salud (peso, calorías, objetivo, medicación).
2. "Se inscribe" solo se cuenta cuando el servidor guarda el registro. Los fundadores reales son los que confirman: `survey.confirmado` y `survey.cupo` en la tabla `leads`.
3. Cada producto usa su propio evento. Kinesis no usa `CompleteRegistration`: es el que optimizan las campañas del curso.
4. Los píxeles se cargan después de que la página ya se ve.
5. Una herramienta nueva se suma primero a la política de privacidad.

## Google Tag Manager
No hace falta con estas tres herramientas. Si se usa, el dueño crea el contenedor `GTM-…` y **el mismo día** se quitan las etiquetas directas: si no, todo se cuenta doble.

## Search Console
Verificar la propiedad `entrenaciencia.com` por DNS y enviar `https://www.entrenaciencia.com/sitemap.xml`.
