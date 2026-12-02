import type { Tables } from '@portal/api';

import {
  isToothNumber,
  STATUS_LABELS,
  SURFACES,
  surfaceLabel,
  type Locale,
  type Surface,
  type ToothNumber,
  type TreatmentStatus,
} from './teeth';

/** Una fila de `treatments`. `surfaces` vacío = tratamiento de diente completo (corona, extracción…). */
export type ToothMark = Pick<Tables<'treatments'>, 'tooth' | 'surfaces' | 'status'>;

export type ToothState = {
  /** Estado del tratamiento de diente completo, si lo hay. */
  whole?: TreatmentStatus;
  surfaces: Partial<Record<Surface, TreatmentStatus>>;
};

// Si varios tratamientos tocan la misma cara gana: en curso > planeado > realizado.
const PRIORITY: Record<TreatmentStatus, number> = { in_progress: 3, planned: 2, done: 1 };

function pick(current: TreatmentStatus | undefined, next: TreatmentStatus): TreatmentStatus {
  return current && PRIORITY[current] >= PRIORITY[next] ? current : next;
}

export function buildToothStates(marks: readonly ToothMark[]): Map<ToothNumber, ToothState> {
  const states = new Map<ToothNumber, ToothState>();
  for (const mark of marks) {
    if (mark.tooth == null || !isToothNumber(mark.tooth)) continue;
    const state = states.get(mark.tooth) ?? { surfaces: {} };
    if (mark.surfaces.length === 0) {
      state.whole = pick(state.whole, mark.status);
    } else {
      for (const s of mark.surfaces) state.surfaces[s] = pick(state.surfaces[s], mark.status);
    }
    states.set(mark.tooth, state);
  }
  return states;
}

const A11Y: Record<Locale, { tooth: string; whole: string; none: string; selected: string }> = {
  es: { tooth: 'Diente', whole: 'Diente completo', none: 'Sin tratamientos', selected: 'Seleccionado' },
  en: { tooth: 'Tooth', whole: 'Whole tooth', none: 'No treatments', selected: 'Selected' },
};

/** Etiqueta accesible: "Diente 16. Oclusal: planeado. Mesial: realizado. Seleccionado." */
export function toothAccessibilityLabel(
  tooth: ToothNumber,
  state: ToothState | undefined,
  selected = false,
  locale: Locale = 'es',
): string {
  const words = A11Y[locale];
  const labels = STATUS_LABELS[locale];
  const parts = [`${words.tooth} ${tooth}`];
  if (state?.whole) parts.push(`${words.whole}: ${labels[state.whole].toLowerCase()}`);
  for (const s of SURFACES) {
    const status = state?.surfaces[s];
    if (!status) continue;
    const name = surfaceLabel(tooth, s, locale);
    parts.push(`${name[0].toUpperCase()}${name.slice(1)}: ${labels[status].toLowerCase()}`);
  }
  if (parts.length === 1) parts.push(words.none);
  // La selección va en la etiqueta en todas las plataformas: react-native-web no emite
  // aria-selected en botones y en nativo accessibilityState no aplica a role="image".
  if (selected) parts.push(words.selected);
  return `${parts.join('. ')}.`;
}
