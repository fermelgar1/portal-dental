import { Odontogram } from '@portal/odontogram';
import { router } from 'expo-router';
import { useMemo } from 'react';

import { PatientGate } from '@/components/patient-gate';
import { TreatmentItem } from '@/components/treatment-item';
import { Body, Screen, Subtitle, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Treatment } from '@/lib/patient-data';

export default function ChartScreen() {
  return <PatientGate>{({ treatments }) => <Chart treatments={treatments} />}</PatientGate>;
}

function Chart({ treatments }: { treatments: Treatment[] }) {
  const { locale, t } = useI18n();
  // Procedimientos sin diente (p. ej. limpieza) no caben en el odontograma: se listan abajo.
  const general = useMemo(() => treatments.filter((tr) => tr.tooth == null), [treatments]);

  return (
    <Screen>
      <Title>{t.chart.title}</Title>
      <Body muted>{t.chart.hint}</Body>
      <Odontogram
        marks={treatments}
        locale={locale}
        onToothPress={(tooth) =>
          router.push({ pathname: '/paciente/diente/[tooth]', params: { tooth: String(tooth) } })
        }
      />
      {general.length > 0 && (
        <>
          <Subtitle>{t.chart.general}</Subtitle>
          {general.map((tr) => (
            <TreatmentItem key={tr.id} treatment={tr} />
          ))}
        </>
      )}
    </Screen>
  );
}
