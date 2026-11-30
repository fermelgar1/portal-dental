import { PERMANENT_TEETH } from '@portal/odontogram';
import { StyleSheet, Text, View } from 'react-native';

import { isSupabaseConfigured } from '@/lib/supabase';

// Pantalla provisional: se reemplaza en #3 (login) y #5 (portal del paciente).
export default function Home() {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Portal de pacientes
      </Text>
      <Text>Dientes en odontograma: {PERMANENT_TEETH.length}</Text>
      <Text>Supabase: {isSupabaseConfigured ? 'configurado' : 'falta .env'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontSize: 24, fontWeight: '600' },
});
