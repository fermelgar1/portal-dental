import type { Tables } from '@portal/api';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Body, Button, Screen, Title, useTheme } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { invitePatient } from '@/lib/invite';
import { supabase } from '@/lib/supabase';

type PatientRow = Pick<Tables<'patients'>, 'id' | 'full_name' | 'email' | 'profile_id'>;

async function fetchPatients() {
  if (!supabase) return { data: null, error: true };
  const { data, error } = await supabase
    .from('patients')
    .select('id, full_name, email, profile_id')
    .order('full_name');
  return { data: error ? null : (data ?? []), error: Boolean(error) };
}

// Inicio del doctor: por ahora solo invita pacientes; el panel completo llega en #7.
export default function DoctorHome() {
  const { fullName, signOut } = useAuth();
  const t = useTheme();
  const [patients, setPatients] = useState<PatientRow[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, { text: string; error: boolean }>>({});

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchPatients().then(({ data, error }) => {
      if (cancelled) return;
      setLoadError(error);
      setPatients(data);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function invite(p: PatientRow) {
    setBusyId(p.id);
    const result = await invitePatient(p.id);
    setBusyId(null);
    setMessages((m) => ({
      ...m,
      [p.id]: !result.ok
        ? { text: result.message, error: true }
        : result.emailSent
          ? { text: `Invitación enviada a ${p.email}.`, error: false }
          : { text: 'Cuenta creada. El paciente puede pedir su código desde el portal.', error: false },
    }));
    if (result.ok) setReloadKey((k) => k + 1);
  }

  return (
    <Screen>
      <Title>Pacientes</Title>
      {fullName && <Body muted>{fullName}</Body>}
      {loadError && <Body danger>No pudimos cargar los pacientes.</Body>}
      {patients?.length === 0 && <Body muted>Aún no hay pacientes registrados.</Body>}
      {patients?.map((p) => (
        <View key={p.id} style={[styles.card, { borderColor: t.border }]}>
          <Body>{p.full_name}</Body>
          <Body muted>{p.email ?? 'Sin correo'}</Body>
          {p.profile_id ? (
            <Body muted>Tiene acceso al portal</Body>
          ) : (
            <Button
              title="Invitar al portal"
              variant="secondary"
              onPress={() => invite(p)}
              busy={busyId === p.id}
              disabled={!p.email}
            />
          )}
          {messages[p.id] && (
            <Body danger={messages[p.id].error} muted={!messages[p.id].error}>
              {messages[p.id].text}
            </Body>
          )}
        </View>
      ))}
      <Button title="Cerrar sesión" variant="secondary" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 6 },
});
