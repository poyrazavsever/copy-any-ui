import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

const CAR = 40;
const TALL = 26;

type TrainProps = {
  /** How many carriages, the engine included. */
  cars: number;
  /** Width of one carriage in points; the height follows. */
  car: number;
  body: string;
  glass: string;
};

/** A train from the side, driving to the right. Its length is the number of carriages. */
export function TrainDrawing({ cars, car, body, glass }: TrainProps) {
  const last = (cars - 1) * CAR;
  return (
    <Svg
      width={cars * car}
      height={(car * TALL) / CAR}
      viewBox={`0 0 ${cars * CAR} ${TALL}`}
      aria-hidden
    >
      {Array.from({ length: cars - 1 }, (_, index) => index * CAR).map((x) => (
        <G key={x}>
          <Rect x={x} y={1} width={CAR - 2} height={20} rx={2.5} fill={body} />
          <Rect x={x + 5} y={6} width={12} height={6.5} rx={1} fill={glass} />
          <Rect x={x + 21} y={6} width={12} height={6.5} rx={1} fill={glass} />
          <Circle cx={x + 9} cy={22} r={3.6} fill={colors.ink} />
          <Circle cx={x + 29} cy={22} r={3.6} fill={colors.ink} />
        </G>
      ))}
      <G x={last}>
        <Path
          d="M2.5 1H18C28 1 35 7 39 16C40 19 38.500 21 36 21H2.500C1 21 0 20 0 18.500V3.500C0 2 1 1 2.500 1Z"
          fill={body}
        />
        <Path d="M20 6C26 6 29.500 8.500 32 12.500H20Z" fill={glass} />
        <Rect x={5} y={6} width={10} height={6.5} rx={1} fill={glass} />
        <Circle cx={9} cy={22} r={3.6} fill={colors.ink} />
        <Circle cx={28} cy={22} r={3.6} fill={colors.ink} />
      </G>
    </Svg>
  );
}

/** A plain back arrow; the page decides what stands next to it. */
export function Back({ color, onPress }: { color: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} color={color} />
    </Pressable>
  );
}

/** The one red button of each page. */
export function Main({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, pressed && { opacity: 0.85 }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={styles.mainWord}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A thin rail to stand a train on. */
export function Rail({ color }: { color: string }) {
  return <View style={[styles.rail, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  main: {
    minHeight: 58,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.red,
    borderRadius: 6,
  },
  mainWord: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.cream },
  rail: { height: 2 },
});
