import * as SecureStore from 'expo-secure-store';

// Almacenamiento de sesión en móvil: Keychain (iOS) / Keystore (Android).
// La sesión de Supabase puede superar ~2 KB (límite histórico de iOS), así que se parte en trozos.
const CHUNK_SIZE = 1800;
const OPTIONS: SecureStore.SecureStoreOptions = {
  // Datos de salud: no se respalda ni migra a otro dispositivo.
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

// SecureStore solo acepta claves con [A-Za-z0-9._-].
const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');

async function getItem(key: string): Promise<string | null> {
  const base = safeKey(key);
  const count = Number(await SecureStore.getItemAsync(`${base}.n`, OPTIONS));
  if (!count) return null;
  const parts = await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(`${base}.${i}`, OPTIONS)),
  );
  return parts.some((p) => p === null) ? null : parts.join('');
}

async function removeItem(key: string): Promise<void> {
  const base = safeKey(key);
  const count = Number(await SecureStore.getItemAsync(`${base}.n`, OPTIONS));
  await SecureStore.deleteItemAsync(`${base}.n`, OPTIONS);
  await Promise.all(
    Array.from({ length: count || 0 }, (_, i) =>
      SecureStore.deleteItemAsync(`${base}.${i}`, OPTIONS),
    ),
  );
}

async function setItem(key: string, value: string): Promise<void> {
  await removeItem(key);
  const base = safeKey(key);
  const chunks = value.match(new RegExp(`[\\s\\S]{1,${CHUNK_SIZE}}`, 'g')) ?? [''];
  await Promise.all(chunks.map((c, i) => SecureStore.setItemAsync(`${base}.${i}`, c, OPTIONS)));
  // El contador se escribe al final: una escritura a medias se lee como "sin sesión".
  await SecureStore.setItemAsync(`${base}.n`, String(chunks.length), OPTIONS);
}

export const sessionStorage = { getItem, setItem, removeItem };
export const detectSessionInUrl = false;
