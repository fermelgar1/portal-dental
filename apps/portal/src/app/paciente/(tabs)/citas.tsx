import { isUpcomingAppointment } from '@portal/api';
import { useMemo } from 'react';

import { PatientGate } from '@/components/patient-gate';
import { Body, Card, Screen, Subtitle, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { useNow } from '@/lib/use-now';
import type { Appointment } from '@/lib/patient-data';

export default function AppointmentsScreen() {
  return <PatientGate>{({ appointments }) => <Appointments appointments={appointments} />}</PatientGate>;
}

function Appointments({ appointments }: { appointments: Appointment[] }) {
  const { t } = useI18n();
  const now = useNow();
  const { upcoming, past } = useMemo(() => {
    // Vienen ordenadas por inicio ascendente; las anteriores se muestran de la más reciente atrás.
    return {
      // Mismo criterio que la próxima cita de Inicio; canceladas y pasadas van a "Anteriores".
      upcoming: appointments.filter((a) => isUpcomingAppointment(a, now)),
      past: appointments.filter((a) => !isUpcomingAppointment(a, now)).reverse(),
    };
  }, [appointments, now]);

  return (
    <Screen>
      <Title>{t.appointments.title}</Title>
      <Subtitle>{t.appointments.upcoming}</Subtitle>
      {upcoming.length === 0 && <Body muted>{t.appointments.noneUpcoming}</Body>}
      {upcoming.map((a) => (
        <AppointmentItem key={a.id} appointment={a} />
      ))}
      <Subtitle>{t.appointments.past}</Subtitle>
      {past.length === 0 && <Body muted>{t.appointments.nonePast}</Body>}
      {past.map((a) => (
        <AppointmentItem key={a.id} appointment={a} />
      ))}
    </Screen>
  );
}

function AppointmentItem({ appointment }: { appointment: Appointment }) {
  const { t, formatDateTime } = useI18n();
  return (
    <Card>
      <Body>{formatDateTime(appointment.starts_at)}</Body>
      {appointment.reason ? <Body muted>{appointment.reason}</Body> : null}
      <Body muted>{t.appointments.status[appointment.status]}</Body>
    </Card>
  );
}
