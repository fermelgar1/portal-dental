import { Body, Button, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';

// Inicio del paciente: el portal completo llega en #5.
export default function PatientHome() {
  const { fullName, signOut } = useAuth();
  return (
    <Screen>
      <Title>Hola{fullName ? `, ${fullName}` : ''}</Title>
      <Body muted>Aquí verás tu odontograma, tratamientos, citas y cotizaciones.</Body>
      <Button title="Cerrar sesión" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
