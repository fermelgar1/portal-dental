import {
  isToothNumber,
  STATUS_LABELS,
  SURFACES,
  surfaceLabel,
  type Surface,
  type ToothNumber,
  type TreatmentStatus,
} from './teeth';

/** Misma forma que una fila de `treatments` (tooth, surfaces, status). */
export type ToothMark = {
  tooth: number | null;
  /** Vacío = el tratamiento es del diente completo (corona, extracción…). */
  surfaces: readonly Surface[];
  status: TreatmentStatus;
};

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

/** Etiqueta accesible: "Diente 16. Oclusal: planeado. Mesial: realizado." */
export function toothAccessibilityLabel(tooth: ToothNumber, state: ToothState | undefined): string {
  const parts = [`Diente ${tooth}`];
  if (state?.whole) parts.push(`Diente completo: ${STATUS_LABELS[state.whole].toLowerCase()}`);
  for (const s of SURFACES) {
    const status = state?.surfaces[s];
    if (!status) continue;
    const name = surfaceLabel(tooth, s);
    parts.push(`${name[0].toUpperCase()}${name.slice(1)}: ${STATUS_LABELS[status].toLowerCase()}`);
  }
  if (parts.length === 1) parts.push('Sin tratamientos');
  return `${parts.join('. ')}.`;
}
