import { nextAppointment, planProgress } from '@portal/api';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { PatientGate } from '@/components/patient-gate';
import { ACCENT, Body, Button, Card, Screen, Subtitle, Title, useTheme } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useNow } from '@/lib/use-now';
import type { Appointment, Treatment } from '@/lib/patient-data';

export default function PatientHome() {
  return <PatientGate>{(data) => <Home {...data} />}</PatientGate>;
}

function Home({ treatments, appointments }: { treatments: Treatment[]; appointments: Appointment[] }) {
  const { fullName, signOut } = useAuth();
  const { t, formatDateTime } = useI18n();
  const theme = useTheme();
  const progress = useMemo(() => planProgress(treatments), [treatments]);
  const now = useNow();
  const next = useMemo(() => nextAppointment(appointments, now), [appointments, now]);

  return (
    <Screen>
      <Title>{t.home.hello(fullName)}</Title>

      <Subtitle>{t.home.progressTitle}</Subtitle>
      <Card>
        {progress.total === 0 ? (
          <Body muted>{t.home.noTreatments}</Body>
        ) : (
          <>
            <Body>{`${progress.percent}%`}</Body>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: progress.percent }}
              style={[styles.track, { backgroundColor: theme.border }]}>
              <View style={[styles.fill, { width: `${progress.percent}%` }]} />
            </View>
            <Body muted>{t.home.progress(progress.done, progress.total)}</Body>
          </>
        )}
      </Card>

      <Subtitle>{t.home.nextTitle}</Subtitle>
      <Card>
        {next ? (
          <>
            <Body>{formatDateTime(next.starts_at)}</Body>
            {next.reason ? <Body muted>{next.reason}</Body> : null}
            <Body muted>{t.appointments.status[next.status]}</Body>
          </>
        ) : (
          <Body muted>{t.home.noNext}</Body>
        )}
      </Card>

      <Button title={t.common.signOut} variant="secondary" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: ACCENT },
});
