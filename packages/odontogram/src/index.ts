// Notación FDI (ISO 3950): cuadrante (1–4 permanentes, 5–8 temporales) + posición.
// El componente SVG llega en #4.

export const PERMANENT_TEETH = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
] as const;

export const PRIMARY_TEETH = [
  55, 54, 53, 52, 51, 61, 62, 63, 64, 65,
  85, 84, 83, 82, 81, 71, 72, 73, 74, 75,
] as const;

export type ToothNumber = (typeof PERMANENT_TEETH)[number] | (typeof PRIMARY_TEETH)[number];

/** Caras: Mesial, Distal, Oclusal/Incisal, Vestibular, Lingual/Palatina. */
export const SURFACES = ['M', 'D', 'O', 'V', 'L'] as const;
export type Surface = (typeof SURFACES)[number];

export const TREATMENT_STATUSES = ['planned', 'in_progress', 'done'] as const;
export type TreatmentStatus = (typeof TREATMENT_STATUSES)[number];

export function isToothNumber(n: number): n is ToothNumber {
  return (PERMANENT_TEETH as readonly number[]).includes(n) || (PRIMARY_TEETH as readonly number[]).includes(n);
}
