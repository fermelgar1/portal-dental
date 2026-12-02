import { isToothNumber, STATUS_COLORS, STATUS_LABELS, surfaceLabel } from '@portal/odontogram';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Card, useTheme } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Treatment } from '@/lib/patient-data';

/** Un tratamiento: procedimiento, estado, diente/caras (opcional) y fecha relevante. */
export function TreatmentItem({ treatment, showTooth }: { treatment: Treatment; showTooth?: boolean }) {
  const { locale, t, formatDate } = useI18n();
  const theme = useTheme();
  const { tooth, surfaces, status } = treatment;

  const where: string[] = [];
  if (showTooth) where.push(tooth == null ? t.history.general : t.history.tooth(tooth));
  if (tooth != null && isToothNumber(tooth)) {
    where.push(
      surfaces.length === 0
        ? t.tooth.wholeTooth
        : `${t.tooth.surfaces}: ${surfaces.map((s) => surfaceLabel(tooth, s, locale)).join(', ')}`,
    );
  }

  const date =
    status === 'done' && treatment.completed_at
      ? t.tooth.doneOn(formatDate(treatment.completed_at))
      : status !== 'done' && treatment.planned_date
        ? t.tooth.plannedFor(formatDate(treatment.planned_date))
        : null;

  return (
    <Card>
      <View style={styles.header}>
        <Body>{treatment.procedure}</Body>
        <View style={styles.status}>
          <View style={[styles.dot, { backgroundColor: STATUS_COLORS[status] }]} />
          <Text style={[styles.statusText, { color: theme.muted }]}>{STATUS_LABELS[locale][status]}</Text>
        </View>
      </View>
      {where.length > 0 && <Body muted>{where.join(' · ')}</Body>}
      {date && <Body muted>{date}</Body>}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { fontSize: 14 },
});
