import { Tabs } from 'expo-router/js-tabs';

import { ACCENT } from '@/components/ui';
import { useI18n } from '@/lib/i18n';

export default function Layout() {
  const { t } = useI18n();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACCENT,
        // Solo texto: sin íconos la etiqueta ocupa la pestaña completa.
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none' },
        tabBarLabelStyle: { fontSize: 13 },
      }}>
      <Tabs.Screen name="index" options={{ title: t.tabs.home }} />
      <Tabs.Screen name="odontograma" options={{ title: t.tabs.chart }} />
      <Tabs.Screen name="historial" options={{ title: t.tabs.history }} />
      <Tabs.Screen name="citas" options={{ title: t.tabs.appointments }} />
      <Tabs.Screen name="cotizaciones" options={{ title: t.tabs.quotes }} />
    </Tabs>
  );
}
