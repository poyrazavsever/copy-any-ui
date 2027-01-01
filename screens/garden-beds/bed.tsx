import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { BED, freeIn, type Row } from "./data";
import { draw } from "./leaves";
import { colors, fonts, tight } from "./theme";
import { veg } from "./vegetables";

type Props = {
  rows: Row[];
  width: number;
  /** The row just put in: it still has to come up. */
  fresh?: number | undefined;
  onRow: (id: number) => void;
};

/** One bed from above. Rows and plants stand at their true distance. */
export function Bed({ rows, width, fresh, onRow }: Props) {
  const perCm = width / BED.wide;
  const free = freeIn(rows);
  return (
    <View style={[styles.bed, { width, height: BED.long * perCm }]}>
      {rows.map((row) => (
        <BedRow
          key={row.id}
          row={row}
          perCm={perCm}
          fresh={row.id === fresh}
          onPress={() => onRow(row.id)}
        />
      ))}
      <View style={styles.free}>
        {free * perCm > 34 && (
          <Text maxFontSizeMultiplier={1.1} style={styles.freeWord}>
            {free} cm free
          </Text>
        )}
      </View>
    </View>
  );
}

type RowProps = { row: Row; perCm: number; fresh: boolean; onPress: () => void };

function BedRow({ row, perCm, fresh, onPress }: RowProps) {
  const still = useReducedMotion();
  const kind = veg(row.veg);
  const width = BED.wide * perCm;
  const height = kind.row * perCm;
  const up = useSharedValue(fresh && !still ? 0 : 1);

  useEffect(() => {
    if (fresh && !still)
      up.set(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }));
  }, [fresh, still, up]);

  const count = Math.floor(BED.wide / kind.apart);
  const first = (BED.wide - (count - 1) * kind.apart) / 2;
  const spots = Array.from({ length: count }, (_, index): [number, number] => [
    (first + index * kind.apart) * perCm,
    height / 2,
  ]);
  // Sown from left to right: the row opens like a curtain.
  const open = useAnimatedStyle(() => ({ width: up.get() * width }));

  return (
    <Pressable
      role="button"
      aria-label={`${kind.many}, ${count} in the row`}
      onPress={onPress}
      style={({ pressed }) => [{ width, height }, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.furrow, { top: height / 2 - 3 }]} />
      <Animated.View style={[styles.curtain, { height }, open]}>
        <Svg width={width} height={height}>
          {draw(row.veg, spots, perCm).map(
            ({ key, d, color }) => d !== "" && <Path key={key} d={d} fill={color} />,
          )}
        </Svg>
      </Animated.View>
      <View style={styles.label}>
        <Text maxFontSizeMultiplier={1} style={styles.name}>
          {kind.name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bed: { overflow: "hidden", backgroundColor: colors.earth, borderRadius: 26 },
  furrow: { position: "absolute", left: 0, right: 0, height: 6, backgroundColor: colors.furrow },
  curtain: { position: "absolute", left: 0, top: 0, overflow: "hidden" },
  label: {
    position: "absolute",
    left: 12,
    bottom: 5,
    paddingHorizontal: 9,
    paddingVertical: 2,
    backgroundColor: colors.white,
    borderRadius: 11,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 14, lineHeight: 19, color: colors.ink },
  free: { flex: 1, alignItems: "center", justifyContent: "center" },
  freeWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.earthWord },
});
