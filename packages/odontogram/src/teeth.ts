import { Constants, type Enums } from '@portal/api';

// Notación FDI (ISO 3950): cuadrante (1–4 permanentes, 5–8 temporales) + posición.
// Orden de los arreglos = orden visual de izquierda a derecha (vista del clínico).

export const PERMANENT_TEETH = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
] as const;

export const PRIMARY_TEETH = [
  55, 54, 53, 52, 51, 61, 62, 63, 64, 65,
  85, 84, 83, 82, 81, 71, 72, 73, 74, 75,
] as const;

export type ToothNumber = (typeof PERMANENT_TEETH)[number] | (typeof PRIMARY_TEETH)[number];

// Caras y estados vienen de los enums de la BD (`gen:types`): un valor nuevo rompe el typecheck
// de las tablas Record<…> de abajo en lugar de quedarse sin color ni etiqueta.
/** Caras: Mesial, Distal, Oclusal/Incisal, Vestibular, Lingual/Palatina. */
export const SURFACES = Constants.public.Enums.tooth_surface;
export type Surface = Enums<'tooth_surface'>;

export const TREATMENT_STATUSES = Constants.public.Enums.treatment_status;
export type TreatmentStatus = Enums<'treatment_status'>;

const VALID_TEETH = new Set<number>([...PERMANENT_TEETH, ...PRIMARY_TEETH]);

export function isToothNumber(n: number): n is ToothNumber {
  return VALID_TEETH.has(n);
}

export type Locale = 'es' | 'en';

export const STATUS_LABELS: Record<Locale, Record<TreatmentStatus, string>> = {
  es: { planned: 'Planeado', in_progress: 'En curso', done: 'Realizado' },
  en: { planned: 'Planned', in_progress: 'In progress', done: 'Done' },
};

/** Rojo/amarillo/azul: además del tono difieren en luminosidad (legibles con daltonismo). */
export const STATUS_COLORS: Record<TreatmentStatus, string> = {
  planned: '#DC2626',
  in_progress: '#EAB308',
  done: '#2563EB',
};

export function quadrant(tooth: ToothNumber): number {
  return Math.floor(tooth / 10);
}

const UPPER_QUADRANTS = new Set([1, 2, 5, 6]);
const PATIENT_RIGHT_QUADRANTS = new Set([1, 4, 5, 8]);

export function isPrimary(tooth: ToothNumber): boolean {
  return quadrant(tooth) >= 5;
}

export function isUpper(tooth: ToothNumber): boolean {
  return UPPER_QUADRANTS.has(quadrant(tooth));
}

/** Cuadrantes del lado derecho del paciente: se dibujan a la izquierda del clínico. */
export function isPatientRight(tooth: ToothNumber): boolean {
  return PATIENT_RIGHT_QUADRANTS.has(quadrant(tooth));
}

export type Side = 'top' | 'bottom' | 'left' | 'right' | 'center';

/**
 * Qué cara queda en cada lado del dibujo. Superiores: vestibular arriba; inferiores: abajo.
 * Mesial apunta siempre hacia la línea media.
 */
export function surfaceAt(tooth: ToothNumber, side: Side): Surface {
  switch (side) {
    case 'center':
      return 'O';
    case 'top':
      return isUpper(tooth) ? 'V' : 'L';
    case 'bottom':
      return isUpper(tooth) ? 'L' : 'V';
    case 'left':
      return isPatientRight(tooth) ? 'D' : 'M';
    case 'right':
      return isPatientRight(tooth) ? 'M' : 'D';
  }
}

const SURFACE_NAMES: Record<Locale, Record<Surface | 'incisal' | 'palatal', string>> = {
  es: { M: 'mesial', D: 'distal', O: 'oclusal', V: 'vestibular', L: 'lingual', incisal: 'incisal', palatal: 'palatina' },
  en: { M: 'mesial', D: 'distal', O: 'occlusal', V: 'buccal', L: 'lingual', incisal: 'incisal', palatal: 'palatal' },
};

export function surfaceLabel(tooth: ToothNumber, surface: Surface, locale: Locale = 'es'): string {
  const names = SURFACE_NAMES[locale];
  // Anteriores (incisivos y caninos, posiciones 1–3): borde incisal.
  if (surface === 'O' && tooth % 10 <= 3) return names.incisal;
  if (surface === 'L' && isUpper(tooth)) return names.palatal;
  return names[surface];
}
