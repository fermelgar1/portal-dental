import { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Polygon, Rect } from 'react-native-svg';

import { buildToothStates, toothAccessibilityLabel, type ToothMark, type ToothState } from './marks';
import {
  isUpper,
  PERMANENT_TEETH,
  quadrant,
  PRIMARY_TEETH,
  STATUS_COLORS,
  STATUS_LABELS,
  surfaceAt,
  TREATMENT_STATUSES,
  type Side,
  type ToothNumber,
  type TreatmentStatus,
} from './teeth';

// Geometría en un viewBox de 100×100: cuadro central (O) y cuatro trapecios alrededor.
const SIDE_POINTS: Record<Exclude<Side, 'center'>, string> = {
  top: '0,0 100,0 70,30 30,30',
  bottom: '0,100 100,100 70,70 30,70',
  left: '0,0 30,30 30,70 0,100',
  right: '100,0 70,30 70,70 100,100',
};
const SIDES = ['top', 'bottom', 'left', 'right'] as const;

const GAP = 2;
const MIDLINE_GAP = 10;
const MIN_TOOTH = 26;
const MAX_TOOTH = 44;
const EMPTY_MARKS: readonly ToothMark[] = [];

export type OdontogramColors = Partial<Record<TreatmentStatus, string>>;

export type OdontogramProps = {
  /** Tratamientos a pintar; acepta directamente filas de `treatments`. */
  marks?: readonly ToothMark[];
  /** Muestra los 20 dientes temporales. Por defecto, solo si hay tratamientos en ellos. */
  showPrimary?: boolean;
  selectedTooth?: ToothNumber | null;
  onToothPress?: (tooth: ToothNumber) => void;
  showLegend?: boolean;
  colors?: OdontogramColors;
  /** Por defecto sigue el esquema del sistema. */
  colorScheme?: 'light' | 'dark';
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
}: OdontogramProps) {
  const palette = usePalette(colors, colorScheme);
  const states = useMemo(() => buildToothStates(marks), [marks]);
  // Un tratamiento en un diente temporal nunca debe quedar oculto.
  const primary = showPrimary ?? [...states.keys()].some((t) => quadrant(t) >= 5);

  // Callback estable para que `memo(Tooth)` sirva aunque el padre pase una función en línea.
  const onPressRef = useRef(onToothPress);
  onPressRef.current = onToothPress;
  const handlePress = useCallback((tooth: ToothNumber) => onPressRef.current?.(tooth), []);

  // Sin medir (render estático y primer render) el tamaño es determinista: mínimo y con desplazamiento.
  // Así el HTML estático y la hidratación coinciden; tras onLayout se ajusta al ancho real.
  const [width, setWidth] = useState(0);
  const perRow = 16;
  const fit = Math.floor((width - MIDLINE_GAP - GAP * (perRow - 1)) / perRow);
  const size = Math.max(MIN_TOOTH, Math.min(MAX_TOOTH, fit));
  // En pantallas angostas se desplaza horizontalmente antes que dejar dientes imposibles de tocar.
  const scrolls = fit < MIN_TOOTH;

  const rows: (readonly ToothNumber[])[] = [
    PERMANENT_TEETH.slice(0, 16),
    ...(primary ? [PRIMARY_TEETH.slice(0, 10), PRIMARY_TEETH.slice(10)] : []),
    PERMANENT_TEETH.slice(16),
  ];

  const chart = (
    <View style={styles.chart}>
      {rows.map((row, i) => (
        <View key={i} style={[styles.row, i === rows.length / 2 && styles.archGap]}>
          {[row.slice(0, row.length / 2), row.slice(row.length / 2)].map((half, h) => (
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
                />
              ))}
            </View>
          ))}
        </View>
      ))}
    </View>
  );

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={styles.root}>
      {/* Siempre el mismo árbol (ScrollView); solo cambia si se puede desplazar. */}
      <ScrollView
        horizontal
        scrollEnabled={scrolls}
        showsHorizontalScrollIndicator={scrolls}
        contentContainerStyle={styles.scroll}>
        {chart}
      </ScrollView>
      {showLegend && <OdontogramLegend colors={colors} colorScheme={colorScheme} />}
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
};

const Tooth = memo(function Tooth({ tooth, size, state, selected, onPress, palette }: ToothProps) {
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
      // La selección va en la etiqueta en todas las plataformas: react-native-web no emite
      // aria-selected en botones y en nativo accessibilityState no aplica a role="image".
      accessibilityLabel={`${toothAccessibilityLabel(tooth, state)}${selected ? ' Seleccionado.' : ''}`}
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
        <Rect x={30} y={30} width={40} height={40} fill={fill('center')} stroke={palette.stroke} strokeWidth={2} />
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

export function OdontogramLegend({ colors, colorScheme }: Pick<OdontogramProps, 'colors' | 'colorScheme'>) {
  const palette = usePalette(colors, colorScheme);
  return (
    <View style={styles.legend}>
      {TREATMENT_STATUSES.map((status) => (
        <View key={status} style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: palette.status[status], borderColor: palette.stroke }]} />
          <Text style={[styles.legendText, { color: palette.text }]}>{STATUS_LABELS[status]}</Text>
        </View>
      ))}
      <View style={styles.legendItem}>
        <View style={[styles.swatch, styles.wholeSwatch, { borderColor: palette.muted }]} />
        <Text style={[styles.legendText, { color: palette.text }]}>Contorno: diente completo</Text>
      </View>
    </View>
  );
}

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
