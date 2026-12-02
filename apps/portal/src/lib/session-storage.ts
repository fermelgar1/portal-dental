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

// Cada operación toca varias entradas; se serializan por clave para que dos guardados
// simultáneos (p. ej. refresco del token al volver a primer plano) no mezclen trozos.
const queues = new Map<string, Promise<unknown>>();
function serialized<T>(key: string, task: () => Promise<T>): Promise<T> {
  const run = (queues.get(key) ?? Promise.resolve()).then(task, task);
  const tail = run.catch(() => undefined);
  queues.set(key, tail);
  tail.then(() => {
    if (queues.get(key) === tail) queues.delete(key);
  });
  return run;
}

async function readChunks(key: string): Promise<string | null> {
  const base = safeKey(key);
  const count = Number(await SecureStore.getItemAsync(`${base}.n`, OPTIONS));
  if (!count) return null;
  const parts = await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(`${base}.${i}`, OPTIONS)),
  );
  return parts.some((p) => p === null) ? null : parts.join('');
}

async function deleteChunks(key: string): Promise<void> {
  const base = safeKey(key);
  const count = Number(await SecureStore.getItemAsync(`${base}.n`, OPTIONS));
  await SecureStore.deleteItemAsync(`${base}.n`, OPTIONS);
  await Promise.all(
    Array.from({ length: count || 0 }, (_, i) =>
      SecureStore.deleteItemAsync(`${base}.${i}`, OPTIONS),
    ),
  );
}

async function writeChunks(key: string, value: string): Promise<void> {
  await deleteChunks(key);
  const base = safeKey(key);
  const chunks = value.match(new RegExp(`[\\s\\S]{1,${CHUNK_SIZE}}`, 'g')) ?? [''];
  await Promise.all(chunks.map((c, i) => SecureStore.setItemAsync(`${base}.${i}`, c, OPTIONS)));
  // El contador se escribe al final: una escritura a medias se lee como "sin sesión".
  await SecureStore.setItemAsync(`${base}.n`, String(chunks.length), OPTIONS);
}

export const sessionStorage = {
  // Si el Keystore/Keychain ya no puede leer la sesión (p. ej. llave invalidada en Android),
  // se borra y se trata como "sin sesión": el usuario vuelve a entrar con su código.
  getItem: (key: string) =>
    serialized(key, () =>
      readChunks(key).catch(async () => {
        await deleteChunks(key).catch(() => undefined);
        return null;
      }),
    ),
  setItem: (key: string, value: string) => serialized(key, () => writeChunks(key, value)),
  removeItem: (key: string) => serialized(key, () => deleteChunks(key)),
};
export const detectSessionInUrl = false;
