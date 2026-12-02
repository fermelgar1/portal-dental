import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Hora actual fijada al montar y al volver a enfocar la pantalla (el render se mantiene puro). */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useFocusEffect(useCallback(() => setNow(Date.now()), []));
  return now;
}
