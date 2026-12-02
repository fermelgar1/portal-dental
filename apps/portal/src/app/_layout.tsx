import { Stack } from 'expo-router';

import { AuthProvider, useAuth } from '@/lib/auth';

function RootStack() {
  const { session, role } = useAuth();
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* index decide a dónde ir según la sesión y el rol. */}
      <Stack.Screen name="index" />
      <Stack.Protected guard={!session}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      {/* Solo es UX: el acceso real a los datos lo controla RLS en Supabase. */}
      <Stack.Protected guard={role === 'patient'}>
        <Stack.Screen name="paciente" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'doctor'}>
        <Stack.Screen name="doctor" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootStack />
    </AuthProvider>
  );
}
