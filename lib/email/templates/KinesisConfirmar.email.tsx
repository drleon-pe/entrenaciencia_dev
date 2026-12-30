import type React from 'react';
import { Body, Container, Head, Heading, Html, Img, Link, Preview, Section, Text } from '@react-email/components';

// Gmail en iPhone invierte los colores en modo oscuro aunque el correo ya sea oscuro. El degradado fija el fondo y la
// mezcla de estas dos capas devuelve el texto a su color. "u + .body" solo existe en Gmail; [data-ogs*], en Outlook.
const Fijo = ({ children }: { children: React.ReactNode }) => <div className="fijo-a"><div className="fijo-b">{children}</div></div>;

interface Props { nombre: string; enlace: string; baja: string; cerrada: boolean; recordatorio?: 1 | 2 }

const LETRA = 'Unbounded, Helvetica, Arial, sans-serif';
const NOCHE = '#05070B', CLARO = '#CED1D5', TENUE = '#A0A4AA';
const RAIZ = 'https://www.entrenaciencia.com/kinesis/img';

// Los beneficios (imagen y alt) deben coincidir con la caja de la web, los términos y lo que se cree en la app.
export default function KinesisConfirmar({ nombre, enlace, baja, cerrada, recordatorio }: Props) {
  const frase = cerrada
    ? 'Falta un paso para entrar a la lista de espera. Te escribiremos cuando salga la app.'
    : recordatorio === 2 ? 'Los cupos de fundador cierran el 15 de enero. Confirma tu correo antes de esa\u00a0fecha.'
    : recordatorio ? 'Todavía no confirmas tu correo. Los 100 cupos se asignan por orden de\u00a0confirmación.'
    : 'Son 100 cupos y se asignan por orden de\u00a0confirmación.';
  const boton = cerrada ? 'Confirmar mi correo' : 'Confirmar mi cupo';
  return (
    <Html lang="es">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
        <style>{`:root{color-scheme:dark;supported-color-schemes:dark}
@font-face{font-family:Unbounded;src:url(https://www.entrenaciencia.com/kinesis/fuentes/unbounded-latin.woff2) format('woff2');font-weight:200 900}
@media (max-width:480px){.caja{padding-left:20px!important;padding-right:20px!important}}
u + .body,u + .body .fondo{background-image:linear-gradient(#05070B,#05070B)!important}
u + .body .fijo-a{background:#000;mix-blend-mode:screen}
u + .body .fijo-b{background:#000;mix-blend-mode:difference}
[data-ogsb] .fondo{background-color:#05070B!important}
[data-ogsc] .claro{color:#CED1D5!important}
[data-ogsc] .tenue{color:#A0A4AA!important}
[data-ogsc] .blanco{color:#FFFFFF!important}`}</style>
      </Head>
      <Preview>{cerrada ? 'Confirma tu correo para entrar a la lista de espera' : 'Son 100 cupos y se asignan por orden de confirmación'}</Preview>
      <Body className="body fondo" style={{ backgroundColor: NOCHE, fontFamily: LETRA, margin: 0, padding: 0 }}>
        <Container className="fondo" style={{ width: '100%', maxWidth: 600, margin: '0 auto', backgroundColor: NOCHE }}>
          <Heading as="h1" style={{ margin: 0, color: '#FFFFFF', fontSize: 28, lineHeight: '36px', fontWeight: 700, textAlign: 'center' }}>
            <Img src={`${RAIZ}/${cerrada ? 'correo-lista' : 'correo-tarjeta'}.jpg`} width="600" alt={cerrada ? 'Kinesis. Confirma tu correo' : 'Kinesis, grupo exclusivo de fundadores. Confirma tu cupo'}
              style={{ display: 'block', width: '100%', height: 'auto' }} />
          </Heading>
          <Section className="caja" style={{ padding: '4px 32px 38px', textAlign: 'center' }}>
            <Fijo><Text className="claro" style={{ color: CLARO, fontSize: 17, lineHeight: '26px', textAlign: 'center', maxWidth: 400, margin: '0 auto 26px' }}>
              {nombre ? `${nombre}, ${frase[0].toLowerCase()}${frase.slice(1)}` : frase}
            </Text></Fijo>
            <Link href={enlace} style={{ display: 'block', backgroundColor: '#23D3FF', borderRadius: 999, color: NOCHE, fontSize: 18, lineHeight: '56px', fontWeight: 700, textDecoration: 'none' }}>
              <Img src={`${RAIZ}/${cerrada ? 'correo-boton-correo' : 'correo-boton-cupo'}.png`} width="536" alt={boton} style={{ display: 'block', width: '100%', height: 'auto' }} />
            </Link>
            {!cerrada && (
              <>
                <Img src={`${RAIZ}/correo-ventajas.jpg`} width="536" alt="1 mes gratis (los demás tendrán 2 semanas) y 50% de descuento en tus primeros 6 meses"
                  style={{ display: 'block', width: '100%', height: 'auto', margin: '44px auto 0', color: '#FFFFFF', fontSize: 17, lineHeight: '26px', textAlign: 'center' }} />
                <Fijo><Text className="claro" style={{ color: CLARO, fontSize: 15, lineHeight: '24px', textAlign: 'center', maxWidth: 420, margin: '28px auto 0' }}>
                  <strong className="blanco" style={{ color: '#FFFFFF' }}>El 1 de febrero</strong> te enviamos el enlace para descargar la app, con tu descuento, y el del grupo privado de{'\u00a0'}WhatsApp.
                </Text></Fijo>
              </>
            )}
          </Section>
          <Section className="caja" style={{ padding: '0 40px 40px', textAlign: 'center' }}>
            <Fijo><Text className="tenue" style={{ color: TENUE, fontSize: 12, lineHeight: '20px', textAlign: 'center', margin: 0 }}>
              ¿El botón no abre? <Link className="claro" href={enlace} style={{ color: CLARO, textDecoration: 'underline' }}>Usa este enlace</Link>.<br />
              ¿No te inscribiste o ya no quieres recibir correos? <Link className="claro" href={baja} style={{ color: CLARO, textDecoration: 'underline' }}>Date de baja</Link>.<br />
              Kinesis, de Entrena con Ciencia. Lima, Perú.
            </Text></Fijo>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
