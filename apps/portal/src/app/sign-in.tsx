import { useState } from 'react';

import { Body, Button, Field, Screen, Title } from '@/components/ui';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const OTP_LENGTH = 6;

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanEmail = email.trim().toLowerCase();

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  // También se llaman desde el teclado (Enter), que no respeta el `disabled` del botón.
  async function sendCode() {
    if (!supabase || busy || !emailValid) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      // Solo entran cuentas existentes: el doctor invita a cada paciente.
      options: { shouldCreateUser: false },
    });
    setBusy(false);
    // Un correo no registrado se trata igual que uno válido para no revelar quién es paciente.
    if (error && error.status !== 422 && error.code !== 'otp_disabled') {
      setError(
        error.status === 429
          ? 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
          : 'No pudimos enviar el código. Inténtalo de nuevo.',
      );
      return;
    }
    setCode('');
    setStep('code');
  }

  async function verifyCode() {
    if (!supabase || busy || code.length !== OTP_LENGTH) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({ email: cleanEmail, token: code, type: 'email' });
    setBusy(false);
    // Con éxito, el cambio de sesión hace que el layout redirija según el rol.
    if (error) setError('El código no es válido o ya expiró.');
  }

  function changeEmail() {
    setError(null);
    setStep('email');
  }

  if (!isSupabaseConfigured) {
    return (
      <Screen>
        <Title>Portal de pacientes</Title>
        <Body danger>Falta configurar Supabase (.env).</Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Portal de pacientes</Title>
      {step === 'email' ? (
        <>
          <Body muted>Escribe el correo que registraste en la clínica y te enviaremos un código de acceso.</Body>
          <Field
            label="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            inputMode="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={sendCode}
            placeholder="tu@correo.com"
          />
          {error && <Body danger>{error}</Body>}
          <Button title="Enviar código" onPress={sendCode} busy={busy} disabled={!emailValid} />
        </>
      ) : (
        <>
          <Body muted>
            Si {cleanEmail} está registrado en la clínica, recibirás un código de {OTP_LENGTH} dígitos. También
            puedes abrir el enlace del correo.
          </Body>
          <Field
            label="Código"
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, OTP_LENGTH))}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            inputMode="numeric"
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            returnKeyType="done"
            onSubmitEditing={verifyCode}
            placeholder="123456"
          />
          {error && <Body danger>{error}</Body>}
          <Button title="Entrar" onPress={verifyCode} busy={busy} disabled={code.length !== OTP_LENGTH} />
          <Button title="Usar otro correo" variant="secondary" onPress={changeEmail} />
        </>
      )}
    </Screen>
  );
}
