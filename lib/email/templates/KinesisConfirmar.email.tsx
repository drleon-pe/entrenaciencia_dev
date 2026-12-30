import { Body, Container, Head, Heading, Html, Img, Link, Preview, Section, Text } from '@react-email/components';

interface Props { nombre: string; enlace: string; cerrada: boolean }

const LETRA = 'Unbounded, Helvetica, Arial, sans-serif';
const NOCHE = '#05070B', CLARO = '#C3CEDC', TENUE = '#93A1B3';
const RAIZ = 'https://www.entrenaciencia.com/kinesis/img';

// Los beneficios (imagen y alt) deben coincidir con la caja de la web, los términos y lo que se cree en la app.
export default function KinesisConfirmar({ nombre, enlace, cerrada }: Props) {
  const frase = cerrada
    ? 'Falta un paso para entrar a la lista de espera. Te escribiremos cuando salga la app.'
    : 'Son 100 cupos y se asignan por orden\u00a0de\u00a0confirmación.';
  const boton = cerrada ? 'Confirmar mi correo' : 'Confirmar mi cupo';
  return (
    <Html lang="es">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
        <style>{`@font-face{font-family:Unbounded;src:url(https://www.entrenaciencia.com/kinesis/fuentes/unbounded-latin.woff2) format('woff2');font-weight:200 900}
@media (max-width:480px){.caja{padding-left:20px!important;padding-right:20px!important}}`}</style>
      </Head>
      <Preview>{cerrada ? 'Confirma tu correo para entrar a la lista de espera' : 'Son 100 cupos y se asignan por orden de confirmación'}</Preview>
      <Body style={{ backgroundColor: NOCHE, fontFamily: LETRA, margin: 0, padding: 0 }}>
        <Container style={{ width: '100%', maxWidth: 600, margin: '0 auto', backgroundColor: NOCHE }}>
          <Heading as="h1" style={{ margin: 0, color: '#FFFFFF', fontSize: 28, lineHeight: '36px', fontWeight: 700, textAlign: 'center' }}>
            <Img src={`${RAIZ}/${cerrada ? 'correo-lista' : 'correo-tarjeta'}.jpg`} width="600" alt={cerrada ? 'Kinesis. Confirma tu correo' : 'Kinesis, grupo exclusivo de fundadores. Confirma tu cupo'}
              style={{ display: 'block', width: '100%', height: 'auto' }} />
          </Heading>
          <Section className="caja" style={{ padding: '4px 32px 38px', textAlign: 'center' }}>
            <Text style={{ color: CLARO, fontSize: 17, lineHeight: '26px', textAlign: 'center', maxWidth: 400, margin: '0 auto 26px' }}>
              {nombre ? `${nombre}, ${frase[0].toLowerCase()}${frase.slice(1)}` : frase}
            </Text>
            <Link href={enlace} style={{ display: 'block', backgroundColor: '#23D3FF', borderRadius: 999, color: NOCHE, fontSize: 18, lineHeight: '56px', fontWeight: 700, textDecoration: 'none' }}>
              <Img src={`${RAIZ}/${cerrada ? 'correo-boton-correo' : 'correo-boton-cupo'}.png`} width="536" alt={boton} style={{ display: 'block', width: '100%', height: 'auto' }} />
            </Link>
            {!cerrada && (
              <>
                <Img src={`${RAIZ}/correo-ventajas.jpg`} width="536" alt="1 mes gratis (los demás tendrán 2 semanas) y 50% de descuento en tus primeros 6 meses"
                  style={{ display: 'block', width: '100%', height: 'auto', margin: '44px auto 0', color: '#FFFFFF', fontSize: 17, lineHeight: '26px', textAlign: 'center' }} />
                <Text style={{ color: CLARO, fontSize: 15, lineHeight: '24px', textAlign: 'center', maxWidth: 420, margin: '28px auto 0' }}>
                  <strong style={{ color: '#FFFFFF' }}>El 1 de febrero</strong> te enviamos el enlace para descargar la app, con tu descuento, y el del grupo privado de{'\u00a0'}WhatsApp.
                </Text>
              </>
            )}
          </Section>
          <Section className="caja" style={{ padding: '0 40px 40px', textAlign: 'center' }}>
            <Text style={{ color: TENUE, fontSize: 12, lineHeight: '20px', textAlign: 'center', margin: 0 }}>
              ¿El botón no abre? <Link href={enlace} style={{ color: CLARO, textDecoration: 'underline' }}>Usa este enlace</Link>.<br />
              ¿No te inscribiste? Ignora este correo.<br />
              Kinesis, de Entrena con Ciencia. Lima, Perú.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
