import { isToothNumber } from '@portal/odontogram';
import { Stack } from 'expo-router';

import { useI18n } from '@/lib/i18n';
import { PatientDataProvider } from '@/lib/patient-data';

export default function Layout() {
  const { t } = useI18n();
  return (
    <PatientDataProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="diente/[tooth]"
          options={({ route }) => {
            const tooth = Number((route.params as { tooth?: string } | undefined)?.tooth);
            return {
              headerShown: true,
              title: isToothNumber(tooth) ? t.tooth.title(tooth) : '',
              headerBackTitle: t.tabs.chart,
            };
          }}
        />
        <Stack.Screen
          name="cotizacion/[id]"
          options={{ headerShown: true, title: t.quotes.detail, headerBackTitle: t.tabs.quotes }}
        />
      </Stack>
    </PatientDataProvider>
  );
}
