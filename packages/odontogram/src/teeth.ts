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

/** Caras: Mesial, Distal, Oclusal/Incisal, Vestibular, Lingual/Palatina. */
export const SURFACES = ['M', 'D', 'O', 'V', 'L'] as const;
export type Surface = (typeof SURFACES)[number];

export const TREATMENT_STATUSES = ['planned', 'in_progress', 'done'] as const;
export type TreatmentStatus = (typeof TREATMENT_STATUSES)[number];

export function isToothNumber(n: number): n is ToothNumber {
  return (PERMANENT_TEETH as readonly number[]).includes(n) || (PRIMARY_TEETH as readonly number[]).includes(n);
}

export const SURFACE_LABELS: Record<Surface, string> = {
  M: 'mesial',
  D: 'distal',
  O: 'oclusal',
  V: 'vestibular',
  L: 'lingual',
};

export const STATUS_LABELS: Record<TreatmentStatus, string> = {
  planned: 'Planeado',
  in_progress: 'En curso',
  done: 'Realizado',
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

export function isUpper(tooth: ToothNumber): boolean {
  return [1, 2, 5, 6].includes(quadrant(tooth));
}

/** Cuadrantes del lado derecho del paciente: se dibujan a la izquierda del clínico. */
export function isPatientRight(tooth: ToothNumber): boolean {
  return [1, 4, 5, 8].includes(quadrant(tooth));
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

export function surfaceLabel(tooth: ToothNumber, surface: Surface): string {
  // Anteriores (incisivos y caninos, posiciones 1–3): borde incisal.
  if (surface === 'O') return tooth % 10 <= 3 ? 'incisal' : 'oclusal';
  if (surface === 'L') return isUpper(tooth) ? 'palatina' : 'lingual';
  return SURFACE_LABELS[surface];
}
