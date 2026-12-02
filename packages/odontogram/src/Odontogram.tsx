import { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import Svg, { Polygon, Rect } from 'react-native-svg';

import { buildToothStates, toothAccessibilityLabel, type ToothMark, type ToothState } from './marks';
import {
  isPrimary,
  isUpper,
  PERMANENT_TEETH,
  PRIMARY_TEETH,
  STATUS_COLORS,
  STATUS_LABELS,
  surfaceAt,
  TREATMENT_STATUSES,
  type Locale,
  type Side,
  type ToothNumber,
  type TreatmentStatus,
} from './teeth';

// Geometría en un viewBox de 100×100: cuadro central (O) y cuatro trapecios alrededor.
const SIDE_POINTS: Record<Side, string> = {
  top: '0,0 100,0 70,30 30,30',
  bottom: '0,100 100,100 70,70 30,70',
  left: '0,0 30,30 30,70 0,100',
  right: '100,0 70,30 70,70 100,100',
  center: '30,30 70,30 70,70 30,70',
};
const SIDES = Object.keys(SIDE_POINTS) as Side[];

const GAP = 2;
const MIDLINE_GAP = 10;
const PER_ROW = 16;
const MIN_TOOTH = 26;
const MAX_TOOTH = 44;
const EMPTY_MARKS: readonly ToothMark[] = [];

// Cada fila ya partida en [lado derecho del paciente, lado izquierdo] alrededor de la línea media.
type Row = readonly [readonly ToothNumber[], readonly ToothNumber[]];
const halves = (teeth: readonly ToothNumber[]): Row => [teeth.slice(0, teeth.length / 2), teeth.slice(teeth.length / 2)];
const UPPER_ROW = halves(PERMANENT_TEETH.slice(0, 16));
const LOWER_ROW = halves(PERMANENT_TEETH.slice(16));
const ROWS: readonly Row[] = [UPPER_ROW, LOWER_ROW];
const ROWS_WITH_PRIMARY: readonly Row[] = [
  UPPER_ROW,
  halves(PRIMARY_TEETH.slice(0, 10)),
  halves(PRIMARY_TEETH.slice(10)),
  LOWER_ROW,
];

/** Lado del diente que cabe en `width`, acotado a [MIN_TOOTH - 1, MAX_TOOTH]; < MIN_TOOTH = no cabe. */
function fitTooth(width: number): number {
  const fit = Math.floor((width - MIDLINE_GAP - GAP * (PER_ROW - 1)) / PER_ROW);
  return Math.max(MIN_TOOTH - 1, Math.min(MAX_TOOTH, fit));
}

export type OdontogramColors = Partial<Record<TreatmentStatus, string>>;

export type OdontogramProps = {
  /** Tratamientos a pintar; acepta directamente filas de `treatments`. Memoízalo: se recalcula por identidad. */
  marks?: readonly ToothMark[];
  /** Muestra los 20 dientes temporales. Por defecto, solo si hay tratamientos en ellos. */
  showPrimary?: boolean;
  selectedTooth?: ToothNumber | null;
  onToothPress?: (tooth: ToothNumber) => void;
  showLegend?: boolean;
  colors?: OdontogramColors;
  /** Por defecto sigue el esquema del sistema. */
  colorScheme?: 'light' | 'dark';
  /** Idioma de la leyenda y las etiquetas accesibles. Por defecto, español. */
  locale?: Locale;
};

type Palette = {
  status: Record<TreatmentStatus, string>;
  text: string;
  muted: string;
  surface: string;
  stroke: string;
  selected: string;
};

function usePalette(colors: OdontogramColors | undefined, scheme: 'light' | 'dark' | undefined): Palette {
  const system = useColorScheme();
  const dark = (scheme ?? system) === 'dark';
  // Dependencias por valor: un objeto `colors` en línea no invalida la paleta en cada render.
  const planned = colors?.planned;
  const inProgress = colors?.in_progress;
  const done = colors?.done;
  return useMemo(
    () => ({
      status: {
        planned: planned ?? STATUS_COLORS.planned,
        in_progress: inProgress ?? STATUS_COLORS.in_progress,
        done: done ?? STATUS_COLORS.done,
      },
      text: dark ? '#F2F2F7' : '#1C1C1E',
      muted: dark ? '#A1A1AA' : '#6B7280',
      surface: dark ? '#18181B' : '#FFFFFF',
      stroke: dark ? '#71717A' : '#9CA3AF',
      selected: '#208AEF',
    }),
    [planned, inProgress, done, dark],
  );
}

export function Odontogram({
  marks = EMPTY_MARKS,
  showPrimary,
  selectedTooth = null,
  onToothPress,
  showLegend = true,
  colors,
  colorScheme,
  locale = 'es',
}: OdontogramProps) {
  const palette = usePalette(colors, colorScheme);
  const { states, hasPrimary } = useMemo(() => {
    const built = buildToothStates(marks);
    return { states: built, hasPrimary: [...built.keys()].some(isPrimary) };
  }, [marks]);
  // Un tratamiento en un diente temporal nunca debe quedar oculto.
  const rows = (showPrimary ?? hasPrimary) ? ROWS_WITH_PRIMARY : ROWS;

  // Callback estable para que `memo(Tooth)` sirva aunque el padre pase una función en línea.
  const onPressRef = useRef(onToothPress);
  onPressRef.current = onToothPress;
  const handlePress = useCallback((tooth: ToothNumber) => onPressRef.current?.(tooth), []);

  // Sin medir (render estático y primer render) el tamaño es determinista: mínimo y con desplazamiento.
  // Así el HTML estático y la hidratación coinciden; tras onLayout se ajusta al ancho real.
  // Se guarda el tamaño ya acotado: un cambio de ancho que no lo altera no re-renderiza.
  const [fit, setFit] = useState(fitTooth(0));
  const size = Math.max(MIN_TOOTH, fit);
  // En pantallas angostas se desplaza horizontalmente antes que dejar dientes imposibles de tocar.
  const scrolls = fit < MIN_TOOTH;

  return (
    <View onLayout={(e) => setFit(fitTooth(e.nativeEvent.layout.width))} style={styles.root}>
      {/* Siempre el mismo árbol (ScrollView); solo cambia si se puede desplazar. */}
      <ScrollView
        horizontal
        scrollEnabled={scrolls}
        showsHorizontalScrollIndicator={scrolls}
        contentContainerStyle={styles.scroll}>
        <View style={styles.chart}>
          {rows.map((row, i) => (
            // La segunda mitad de las filas es la arcada inferior.
            <View key={i} style={[styles.row, i === rows.length / 2 && styles.archGap]}>
              {row.map((half, h) => (
                <View key={h} style={[styles.half, h === 0 && { marginRight: MIDLINE_GAP }]}>
                  {half.map((tooth) => (
                    <Tooth
                      key={tooth}
                      tooth={tooth}
                      size={size}
                      state={states.get(tooth)}
                      selected={tooth === selectedTooth}
                      onPress={onToothPress ? handlePress : undefined}
                      palette={palette}
                      locale={locale}
                    />
                  ))}
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      {showLegend && <Legend palette={palette} locale={locale} />}
    </View>
  );
}

type ToothProps = {
  tooth: ToothNumber;
  size: number;
  state: ToothState | undefined;
  selected: boolean;
  onPress?: (tooth: ToothNumber) => void;
  palette: Palette;
  locale: Locale;
};

const Tooth = memo(function Tooth({ tooth, size, state, selected, onPress, palette, locale }: ToothProps) {
  const upper = isUpper(tooth);
  const fill = (side: Side) => {
    const status = state?.surfaces[surfaceAt(tooth, side)];
    return status ? palette.status[status] : palette.surface;
  };
  // Tratamiento de diente completo: contorno grueso del color del estado.
  const outline = state?.whole ? palette.status[state.whole] : palette.stroke;
  const label = (
    <Text style={[styles.number, { color: selected ? palette.selected : palette.muted, fontSize: size * 0.36 }]}>
      {tooth}
    </Text>
  );

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={toothAccessibilityLabel(tooth, state, selected, locale)}
      disabled={!onPress}
      onPress={() => onPress?.(tooth)}
      style={({ pressed }) => [
        styles.tooth,
        { width: size, borderColor: selected ? palette.selected : 'transparent' },
        pressed && { opacity: 0.6 },
      ]}>
      {upper && label}
      <Svg width={size - 4} height={size - 4} viewBox="-4 -4 108 108">
        {SIDES.map((side) => (
          <Polygon key={side} points={SIDE_POINTS[side]} fill={fill(side)} stroke={palette.stroke} strokeWidth={2} />
        ))}
        <Rect
          x={0}
          y={0}
          width={100}
          height={100}
          fill="none"
          stroke={outline}
          strokeWidth={state?.whole ? 8 : 2}
        />
      </Svg>
      {!upper && label}
    </Pressable>
  );
});

export function OdontogramLegend({
  colors,
  colorScheme,
  locale = 'es',
}: Pick<OdontogramProps, 'colors' | 'colorScheme' | 'locale'>) {
  return <Legend palette={usePalette(colors, colorScheme)} locale={locale} />;
}

const WHOLE_LEGEND: Record<Locale, string> = { es: 'Contorno: diente completo', en: 'Outline: whole tooth' };

// La paleta es estable por valor: la leyenda no se re-renderiza al cambiar la selección.
const Legend = memo(function Legend({ palette, locale }: { palette: Palette; locale: Locale }) {
  return (
    <View style={styles.legend}>
      {TREATMENT_STATUSES.map((status) => (
        <View key={status} style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: palette.status[status], borderColor: palette.stroke }]} />
          <Text style={[styles.legendText, { color: palette.text }]}>{STATUS_LABELS[locale][status]}</Text>
        </View>
      ))}
      <View style={styles.legendItem}>
        <View style={[styles.swatch, styles.wholeSwatch, { borderColor: palette.muted }]} />
        <Text style={[styles.legendText, { color: palette.text }]}>{WHOLE_LEGEND[locale]}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { width: '100%', gap: 12 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingBottom: 4 },
  chart: { alignSelf: 'center', gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'center' },
  archGap: { marginTop: 10 },
  half: { flexDirection: 'row', gap: GAP },
  tooth: { alignItems: 'center', borderWidth: 2, borderRadius: 6, paddingVertical: 2 },
  number: { fontVariant: ['tabular-nums'], fontWeight: '500' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 14, height: 14, borderRadius: 3, borderWidth: 1 },
  wholeSwatch: { borderWidth: 3, backgroundColor: 'transparent' },
  legendText: { fontSize: 13 },
});
