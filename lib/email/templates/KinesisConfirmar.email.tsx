import { Body, Button, Container, Head, Heading, Html, Img, Link, Preview, Text } from '@react-email/components';

interface Props { nombre: string; enlace: string; cerrada: boolean }

const LETRA = 'Helvetica, Arial, sans-serif';
const texto = { color: '#3B4658', fontSize: 16, lineHeight: '25px', margin: '0 0 16px' } as const;

export default function KinesisConfirmar({ nombre, enlace, cerrada }: Props) {
  return (
    <Html lang="es">
      <Head />
      <Preview>{cerrada ? 'Confirma tu correo para entrar a la lista de espera' : 'Falta un paso para reservar tu cupo de fundador'}</Preview>
      <Body style={{ backgroundColor: '#EEF2F7', fontFamily: LETRA, margin: 0, padding: '28px 12px' }}>
        <Container style={{ maxWidth: 520, margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: 20, padding: '36px 32px' }}>
          <Img src="https://www.entrenaciencia.com/kinesis/img/icono-kinesis-180.png" width={52} height={52} alt="Kinesis" style={{ borderRadius: 13, marginBottom: 26 }} />
          <Heading as="h1" style={{ color: '#05070B', fontSize: 25, lineHeight: '32px', fontWeight: 700, margin: '0 0 14px' }}>
            {nombre ? `${nombre}, confirma tu correo` : 'Confirma tu correo'}
          </Heading>
          <Text style={texto}>
            {cerrada
              ? 'Toca el botón para entrar a la lista de espera de Kinesis. Te escribiremos cuando salga la app.'
              : 'Toca el botón para reservar tu cupo de fundador de Kinesis. Son 100 cupos y se asignan por orden de confirmación.'}
          </Text>
          <Button href={enlace} style={{ backgroundColor: '#05070B', color: '#FFFFFF', borderRadius: 999, fontSize: 16, fontWeight: 700, padding: '15px 28px', margin: '8px 0 24px' }}>
            {cerrada ? 'Confirmar mi correo' : 'Confirmar mi cupo'}
          </Button>
          {!cerrada && (
            <Text style={texto}>
              Con tu cupo recibes un mes gratis desde el 1 de febrero de 2027 y entras a un grupo privado de WhatsApp para darnos tu feedback.
              Si los cupos ya se llenaron, quedas en lista de espera.
            </Text>
          )}
          <Text style={{ color: '#5A6678', fontSize: 13, lineHeight: '20px', margin: '20px 0 0', borderTop: '1px solid #E1E7EF', paddingTop: 20 }}>
            Si el botón no abre, copia este enlace: <Link href={enlace} style={{ color: '#0A5F78', wordBreak: 'break-all' }}>{enlace}</Link>
          </Text>
          <Text style={{ color: '#5A6678', fontSize: 13, lineHeight: '20px', margin: '12px 0 0' }}>
            ¿No te inscribiste? Ignora este correo y no reservaremos nada a tu nombre. Entrena con Ciencia, Lima, Perú.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
