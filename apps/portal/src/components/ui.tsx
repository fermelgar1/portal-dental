import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const ACCENT = '#208AEF';

export function useTheme() {
  const dark = useColorScheme() === 'dark';
  return {
    text: dark ? '#F2F2F7' : '#1C1C1E',
    muted: dark ? '#A1A1AA' : '#6B7280',
    bg: dark ? '#000000' : '#FFFFFF',
    border: dark ? '#3F3F46' : '#D1D5DB',
    danger: dark ? '#F87171' : '#B91C1C',
  };
}

export function Screen({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>
      {children}
    </Text>
  );
}

export function Body({ children, muted, danger }: { children: ReactNode; muted?: boolean; danger?: boolean }) {
  const t = useTheme();
  const color = danger ? t.danger : muted ? t.muted : t.text;
  return <Text style={[styles.body, { color }]}>{children}</Text>;
}

export function Subtitle({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={[styles.subtitle, { color: t.text }]}>
      {children}
    </Text>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <View style={[styles.card, { borderColor: t.border }]}>{children}</View>;
}

export function Field(props: TextInputProps & { label: string }) {
  const t = useTheme();
  const { label, style, ...rest } = props;
  return (
    <>
      <Text style={[styles.label, { color: t.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.muted}
        style={[styles.input, { color: t.text, borderColor: t.border }, style]}
        {...rest}
      />
    </>
  );
}

export function Button({
  title,
  onPress,
  busy,
  disabled,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}) {
  const t = useTheme();
  const primary = variant === 'primary';
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary ? { backgroundColor: ACCENT } : { borderColor: t.border, borderWidth: 1 },
        (pressed || off) && { opacity: 0.6 },
      ]}>
      {busy ? (
        <ActivityIndicator color={primary ? '#fff' : t.text} />
      ) : (
        <Text style={[styles.buttonText, { color: primary ? '#fff' : t.text }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 12, padding: 24, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '600', marginBottom: 4 },
  subtitle: { fontSize: 19, fontWeight: '600', marginTop: 8 },
  body: { fontSize: 16, lineHeight: 22 },
  card: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 6 },
  label: { fontSize: 14, fontWeight: '500' },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  button: { minHeight: 48, borderRadius: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
