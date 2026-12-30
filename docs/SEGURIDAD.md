# Seguridad de formularios y datos

## Todo formulario nuevo
- [ ] Los datos entran por `lib/entrada.ts`: tamaño máximo, texto limpio, correo válido y opciones de una lista cerrada.
- [ ] Lo importante se calcula en el servidor. No se confía en lo que manda el navegador.
- [ ] Todo texto de una persona se escapa antes de ponerlo en HTML, correos o PDF.
- [ ] El permiso se exige también en el servidor.
- [ ] Lleva un campo trampa para bots y límite de envíos.
- [ ] Si no se pudo guardar, la persona lo sabe.
- [ ] Los errores no muestran detalles internos.
- [ ] Si envía correos, solo a quien confirmó su dirección.

## Base de datos
- Toda tabla con protección por filas (RLS). Toda vista con `security_invoker`.
- La clave de servicio se usa solo en el servidor y nunca se escribe en el repo.
- Pedir solo los datos necesarios. Los de salud requieren un permiso aparte.
- Los cambios de estructura se guardan como migraciones y se prueban antes.

## Cada mes
- [ ] `npm audit` y actualizar lo grave.
- [ ] Revisar los avisos de seguridad de Supabase.
- [ ] Comprobar que `legal.html` diga lo que el sitio hace de verdad.
