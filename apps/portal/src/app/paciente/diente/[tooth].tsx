import { isToothNumber } from '@portal/odontogram';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { PatientGate } from '@/components/patient-gate';
import { TreatmentItem } from '@/components/treatment-item';
import { Body, Screen, Subtitle } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Treatment } from '@/lib/patient-data';

export default function ToothScreen() {
  const { tooth } = useLocalSearchParams<{ tooth: string }>();
  const n = Number(tooth);
  return <PatientGate>{({ treatments }) => <ToothDetail tooth={n} treatments={treatments} />}</PatientGate>;
}

function ToothDetail({ tooth, treatments }: { tooth: number; treatments: Treatment[] }) {
  const { t } = useI18n();
  const { planned, done } = useMemo(() => {
    const mine = treatments.filter((tr) => tr.tooth === tooth);
    return {
      // Planeados incluye los que están en curso (aún no realizados).
      planned: mine.filter((tr) => tr.status !== 'done'),
      done: mine.filter((tr) => tr.status === 'done'),
    };
  }, [treatments, tooth]);

  if (!isToothNumber(tooth)) {
    return (
      <Screen>
        <Body danger>{t.tooth.invalid}</Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <Subtitle>{t.tooth.planned}</Subtitle>
      {planned.length === 0 && <Body muted>{t.tooth.nonePlanned}</Body>}
      {planned.map((tr) => (
        <TreatmentItem key={tr.id} treatment={tr} />
      ))}
      <Subtitle>{t.tooth.done}</Subtitle>
      {done.length === 0 && <Body muted>{t.tooth.noneDone}</Body>}
      {done.map((tr) => (
        <TreatmentItem key={tr.id} treatment={tr} />
      ))}
    </Screen>
  );
}
