import { router } from 'expo-router';

import { PatientGate } from '@/components/patient-gate';
import { QuoteSummary } from '@/components/quote-summary';
import { Body, Screen, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Quote } from '@/lib/patient-data';

export default function QuotesScreen() {
  return <PatientGate>{({ quotes }) => <Quotes quotes={quotes} />}</PatientGate>;
}

function Quotes({ quotes }: { quotes: Quote[] }) {
  const { t } = useI18n();
  return (
    <Screen>
      <Title>{t.quotes.title}</Title>
      {quotes.length === 0 && <Body muted>{t.quotes.empty}</Body>}
      {quotes.map((q) => (
        <QuoteSummary
          key={q.id}
          quote={q}
          onPress={() => router.push({ pathname: '/paciente/cotizacion/[id]', params: { id: q.id } })}
        />
      ))}
    </Screen>
  );
}
