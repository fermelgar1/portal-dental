import { canAcceptQuote } from '@portal/api';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PatientGate } from '@/components/patient-gate';
import { useQuoteStatusLabel } from '@/components/quote-summary';
import { Body, Button, Card, Screen, Subtitle, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { usePatientData, type Quote } from '@/lib/patient-data';
import { quoteHtml } from '@/lib/quote-html';
import { exportQuotePdf } from '@/lib/quote-pdf';
import { supabase } from '@/lib/supabase';

export default function QuoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PatientGate>{({ quotes }) => <QuoteDetail quote={quotes.find((q) => q.id === id)} />}</PatientGate>;
}

function QuoteDetail({ quote }: { quote: Quote | undefined }) {
  const i18n = useI18n();
  const { t, formatDate, formatMoney } = i18n;
  const { refresh } = usePatientData();
  const statusLabel = useQuoteStatusLabel();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<'accept' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!quote) {
    return (
      <Screen>
        <Body danger>{t.quotes.notFound}</Body>
      </Screen>
    );
  }

  const money = (n: number) => formatMoney(n, quote.currency);

  const accept = async () => {
    setBusy('accept');
    setError(null);
    const result = supabase
      ? await supabase.rpc('accept_quote', { p_quote_id: quote.id, p_seen_updated_at: quote.updated_at })
      : null;
    setBusy(null);
    setConfirming(false);
    if (!result || result.error) {
      setError(t.quotes.acceptError);
      // Puede haber vencido o cambiado desde que se cargó: se trae la versión actual sin
      // desmontar la pantalla (el aviso sigue visible).
      if (result) refresh();
      return;
    }
    // Recarga desde la BD: el estado mostrado es el que quedó guardado.
    refresh();
  };

  const exportPdf = async () => {
    setBusy('pdf');
    setError(null);
    try {
      await exportQuotePdf(quoteHtml(quote, i18n));
    } catch {
      setError(t.quotes.pdfError);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <Title>{t.quotes.detail}</Title>
      <Body muted>{t.quotes.createdOn(formatDate(quote.created_at))}</Body>
      {quote.valid_until ? <Body muted>{t.quotes.validUntil(formatDate(quote.valid_until))}</Body> : null}
      <Body>{statusLabel(quote)}</Body>

      <Subtitle>{t.quotes.items}</Subtitle>
      {quote.quote_items.length === 0 && <Body muted>{t.quotes.noItems}</Body>}
      {quote.quote_items.map((item) => (
        <Card key={item.id}>
          <Body>{item.description}</Body>
          {item.tooth ? <Body muted>{t.quotes.tooth(item.tooth)}</Body> : null}
          <View style={styles.row}>
            <Body muted>{t.quotes.qty(item.quantity, money(item.unit_price))}</Body>
            <Body>{money(item.amount)}</Body>
          </View>
        </Card>
      ))}

      <Card>
        <View style={styles.row}>
          <Body muted>{t.quotes.subtotal}</Body>
          <Body>{money(quote.subtotal)}</Body>
        </View>
        {quote.discount > 0 && (
          <View style={styles.row}>
            <Body muted>{t.quotes.discount}</Body>
            <Body>{`−${money(quote.discount)}`}</Body>
          </View>
        )}
        <View style={styles.row}>
          <Subtitle>{t.quotes.total}</Subtitle>
          <Subtitle>{money(quote.total)}</Subtitle>
        </View>
      </Card>

      {error ? <Body danger>{error}</Body> : null}

      {canAcceptQuote(quote) &&
        (confirming ? (
          <>
            <Button title={t.quotes.confirmAccept} busy={busy === 'accept'} disabled={busy !== null} onPress={accept} />
            <Button
              title={t.quotes.cancel}
              variant="secondary"
              disabled={busy !== null}
              onPress={() => setConfirming(false)}
            />
          </>
        ) : (
          <Button title={t.quotes.accept} disabled={busy !== null} onPress={() => setConfirming(true)} />
        ))}
      <Button
        title={t.quotes.exportPdf}
        variant="secondary"
        busy={busy === 'pdf'}
        disabled={busy !== null}
        onPress={exportPdf}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
});
