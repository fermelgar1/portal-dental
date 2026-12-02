import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Body, Button, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function Index() {
  const { loading, session, role, profileError, reloadProfile, signOut } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </View>
    );
  }
  if (!session) return <Redirect href="/sign-in" />;
  if (role === 'doctor') return <Redirect href="/doctor" />;
  if (role === 'patient') return <Redirect href="/paciente" />;

  return (
    <Screen>
      <Title>No pudimos cargar tu cuenta</Title>
      <Body muted>
        {profileError
          ? 'Revisa tu conexión e inténtalo de nuevo.'
          : 'Tu cuenta no tiene un perfil asignado. Contacta a la clínica.'}
      </Body>
      {profileError && <Button title="Reintentar" onPress={reloadProfile} />}
      <Button title="Cerrar sesión" variant="secondary" onPress={signOut} />
    </Screen>
  );
}
