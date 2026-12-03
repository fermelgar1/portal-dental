import { isQuoteExpired } from '@portal/api';
import { Pressable } from 'react-native';

import { Body, Card } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Quote } from '@/lib/patient-data';

/** Estado visible: una pendiente con la vigencia pasada se muestra como vencida. */
export function useQuoteStatusLabel() {
  const { t } = useI18n();
  return (q: Quote) => (isQuoteExpired(q) ? t.quotes.expired : t.quotes.status[q.status]);
}

export function QuoteSummary({ quote, onPress }: { quote: Quote; onPress: () => void }) {
  const { t, formatDate, formatMoney } = useI18n();
  const statusLabel = useQuoteStatusLabel();
  const total = formatMoney(quote.total, quote.currency);
  const status = statusLabel(quote);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.quotes.detail}, ${formatDate(quote.created_at)}, ${total}, ${status}`}
      onPress={onPress}
      style={({ pressed }) => pressed && { opacity: 0.6 }}>
      <Card>
        <Body>{t.quotes.createdOn(formatDate(quote.created_at))}</Body>
        <Body>{`${t.quotes.total}: ${total}`}</Body>
        {quote.valid_until ? <Body muted>{t.quotes.validUntil(formatDate(quote.valid_until))}</Body> : null}
        <Body muted>{status}</Body>
      </Card>
    </Pressable>
  );
}
