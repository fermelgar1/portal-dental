import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Body, Button, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { usePatientData, type Appointment, type Quote, type Treatment } from '@/lib/patient-data';

type Ready = { treatments: Treatment[]; appointments: Appointment[]; quotes: Quote[] };

/** Muestra carga / error / sin expediente; con datos listos, dibuja `children`. */
export function PatientGate({ children }: { children: (data: Ready) => ReactNode }) {
  const { data, reload } = usePatientData();
  const { signOut } = useAuth();
  const { t } = useI18n();

  if (data.state === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel={t.common.loading} />
      </View>
    );
  }
  if (data.state === 'error') {
    return (
      <Screen>
        <Body danger>{t.common.loadError}</Body>
        <Button title={t.common.retry} onPress={reload} />
        <Button title={t.common.signOut} variant="secondary" onPress={signOut} />
      </Screen>
    );
  }
  if (data.state === 'no-record') {
    return (
      <Screen>
        <Body muted>{t.common.noRecord}</Body>
        <Button title={t.common.signOut} variant="secondary" onPress={signOut} />
      </Screen>
    );
  }
  return children(data);
}
