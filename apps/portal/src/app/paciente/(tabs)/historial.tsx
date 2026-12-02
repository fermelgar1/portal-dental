import { useMemo } from 'react';

import { PatientGate } from '@/components/patient-gate';
import { TreatmentItem } from '@/components/treatment-item';
import { Body, Screen, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Treatment } from '@/lib/patient-data';

export default function HistoryScreen() {
  return <PatientGate>{({ treatments }) => <History treatments={treatments} />}</PatientGate>;
}

function History({ treatments }: { treatments: Treatment[] }) {
  const { t } = useI18n();
  // Realizados, del más reciente al más antiguo (sin fecha al final).
  const done = useMemo(
    () =>
      treatments
        .filter((tr) => tr.status === 'done')
        .sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? '')),
    [treatments],
  );

  return (
    <Screen>
      <Title>{t.history.title}</Title>
      {done.length === 0 && <Body muted>{t.history.empty}</Body>}
      {done.map((tr) => (
        <TreatmentItem key={tr.id} treatment={tr} showTooth />
      ))}
    </Screen>
  );
}
