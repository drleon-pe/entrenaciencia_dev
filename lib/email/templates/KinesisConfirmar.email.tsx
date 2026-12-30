import { Body, Button, Container, Head, Heading, Html, Img, Link, Preview, Section, Text } from '@react-email/components';

interface Props { nombre: string; enlace: string; cerrada: boolean }

const LETRA = 'Unbounded, Helvetica, Arial, sans-serif';
const NOCHE = '#05070B', CLARO = '#C3CEDC', TENUE = '#93A1B3';
const RAIZ = 'https://www.entrenaciencia.com/kinesis/img';

// Los beneficios (imagen y alt) deben coincidir con la caja de la web, los términos y lo que se cree en la app.
export default function KinesisConfirmar({ nombre, enlace, cerrada }: Props) {
  const que = cerrada ? 'confirma tu correo' : 'confirma tu cupo\u00a0de\u00a0fundador';
  const titulo = nombre ? `${nombre}, ${que}` : que[0].toUpperCase() + que.slice(1);
  return (
    <Html lang="es">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
        <style>{`@font-face{font-family:Unbounded;src:url(https://www.entrenaciencia.com/kinesis/fuentes/unbounded-latin.woff2) format('woff2');font-weight:200 900}
@media (max-width:480px){.tit{font-size:26px!important;line-height:33px!important}.caja{padding-left:20px!important;padding-right:20px!important}.cta{display:block!important}}`}</style>
      </Head>
      <Preview>{cerrada ? 'Confirma tu correo para entrar a la lista de espera' : 'Son 100 cupos y se asignan por orden de confirmación'}</Preview>
      <Body style={{ backgroundColor: NOCHE, fontFamily: LETRA, margin: 0, padding: 0 }}>
        <Container style={{ width: '100%', maxWidth: 600, margin: '0 auto', backgroundColor: NOCHE }}>
          <Img src={`${RAIZ}/correo-cabecera.jpg`} width="600" alt="Kinesis"
            style={{ display: 'block', width: '100%', height: 'auto', color: '#FFFFFF', fontSize: 30, lineHeight: '60px', textAlign: 'center' }} />
          <Section className="caja" style={{ padding: '10px 40px 44px', textAlign: 'center' }}>
            <Heading as="h1" className="tit" style={{ color: '#FFFFFF', fontSize: 32, lineHeight: '40px', fontWeight: 700, letterSpacing: '-1px', textAlign: 'center', maxWidth: 440, margin: '0 auto 14px' }}>{titulo}</Heading>
            <Text style={{ color: CLARO, fontSize: 16, lineHeight: '25px', textAlign: 'center', maxWidth: 400, margin: '0 auto 26px' }}>
              {cerrada
                ? 'Falta un paso para entrar a la lista de espera. Te escribiremos cuando salga la app.'
                : 'Son 100 cupos y se asignan por orden de confirmación.'}
            </Text>
            <Button className="cta" href={enlace} style={{ backgroundColor: '#23D3FF', color: NOCHE, borderRadius: 999, fontSize: 17, fontWeight: 700, textAlign: 'center', padding: '18px 48px' }}>
              {cerrada ? 'Confirmar mi correo' : 'Confirmar mi cupo'}
            </Button>
            {!cerrada && (
              <>
                <Img src={`${RAIZ}/correo-beneficios.png`} width="520" alt="Por ser fundador: 1 mes gratis (los demás tendrán 2 semanas) y 50% de descuento en tus primeros 6 meses"
                  style={{ display: 'block', width: '100%', height: 'auto', margin: '44px auto 0', color: '#FFFFFF', fontSize: 17, lineHeight: '26px', textAlign: 'center' }} />
                <Text style={{ color: CLARO, fontSize: 15, lineHeight: '24px', textAlign: 'center', maxWidth: 420, margin: '28px auto 0' }}>
                  <strong style={{ color: '#FFFFFF' }}>El 1 de febrero</strong> te enviamos por correo el enlace para descargar la app, con tu descuento, y el del grupo privado de{'\u00a0'}WhatsApp.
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
