import { useEffect } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Paint, type Pair, paint } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight, wordsOn } from "./theme";

type Props = {
  wall: Paint;
  pairs: Pair[];
  at: number;
  onPick: (at: number) => void;
  onTins: () => void;
  onBack: () => void;
};

/** One wall with a door, painted in the three colours that will meet in the room. */
export function PairPage({ wall, pairs, at, onPick, onTins, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wood = paint(pairs[at]?.wood ?? "chalk");
  const ceiling = paint(pairs[at]?.ceiling ?? "chalk");
  const door = Math.min(width * 0.44, 190);
  // The longest word of the name has to fit beside the door.
  const longest = Math.max(...wall.name.split(" ").map((word) => word.length));
  const beside = width - door - 76;
  const big = Math.min(36, beside / (longest * 0.56));

  return (
    <View style={styles.page}>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={{ flexGrow: 1 }}>
        <Painted hex={ceiling.hex} style={{ paddingTop: insets.top + 4, paddingBottom: 16 }}>
          <View style={styles.top}>
            <Back color={wordsOn(ceiling.hex)} onPress={onBack} />
            <Named part="Ceiling" one={ceiling} />
          </View>
        </Painted>
        <Painted hex={wood.hex} style={styles.cornice} />
        <Painted hex={wall.hex} style={styles.wall}>
          <View style={[styles.wallName, { width: beside }]}>
            <Named part="Wall" one={wall} big={big} />
          </View>
          <Painted hex={wood.hex} style={[styles.frame, { width: door + 24 }]}>
            <View style={[styles.door, { width: door }]}>
              <View style={[styles.panel, { flex: 3 }]}>
                <Named part="Woodwork" one={wood} />
              </View>
              <View style={styles.knob} />
              <View style={[styles.panel, { flex: 2 }]} />
            </View>
          </Painted>
          <Painted hex={wood.hex} style={[styles.skirting, { right: door + 44 }]} />
          <Painted hex={wood.hex} style={[styles.skirting, { left: width - 20 }]} />
        </Painted>
        <View role="radiogroup" aria-label="Partners" style={styles.pairs}>
          {pairs.map((one, index) => (
            <Pressable
              key={one.name}
              role="radio"
              aria-checked={index === at}
              aria-label={`${one.name}: woodwork ${paint(one.wood).name}, ceiling ${paint(one.ceiling).name}`}
              onPress={() => onPick(index)}
              style={({ pressed }) => [styles.pair, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.sample, index === at && { borderColor: colors.ink }]}>
                <View style={[styles.sampleTop, { backgroundColor: paint(one.ceiling).hex }]} />
                <View style={styles.sampleWall}>
                  <View style={{ flex: 3, backgroundColor: wall.hex }} />
                  <View style={{ flex: 2, backgroundColor: paint(one.wood).hex }} />
                </View>
              </View>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.pairName, index === at && { color: colors.ink }]}
              >
                {one.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button word="Count the tins" onPress={onTins} />
      </View>
    </View>
  );
}

function Named({ part, one, big }: { part: string; one: Paint; big?: number }) {
  const color = wordsOn(one.hex);
  return (
    <View style={{ flexShrink: 1 }}>
      <Text
        role={big ? "heading" : undefined}
        maxFontSizeMultiplier={1.1}
        style={[
          styles.name,
          { color },
          big ? { fontSize: big, lineHeight: big * 1.12 } : undefined,
        ]}
      >
        {one.name}
      </Text>
      <Text maxFontSizeMultiplier={1.1} style={[styles.part, { color }]}>
        {part}
      </Text>
    </View>
  );
}

type PaintedProps = { hex: string; style?: ViewStyle | ViewStyle[]; children?: React.ReactNode };

/** A surface that takes its new colour slowly enough to see which ones change. */
function Painted({ hex, style, children }: PaintedProps) {
  const still = useReducedMotion();
  const color = useSharedValue(hex);
  useEffect(() => {
    color.set(still ? hex : withTiming(hex, { duration: 360 }));
  }, [hex, still, color]);
  const painted = useAnimatedStyle(() => ({ backgroundColor: color.get() }));
  return <Animated.View style={[style, painted]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.floor },
  top: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 20 },
  cornice: { height: 14 },
  wall: { flexGrow: 1, minHeight: 272, paddingTop: 30 },
  wallName: { position: "absolute", top: 18, left: 20 },
  frame: { flex: 1, alignSelf: "flex-end", marginRight: 20, paddingTop: 12, paddingHorizontal: 12 },
  door: {
    flex: 1,
    gap: 12,
    padding: 16,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderColor: "rgba(0,0,0,0.22)",
  },
  panel: { justifyContent: "flex-start", padding: 10, borderWidth: 1.5, borderColor: "#00000033" },
  knob: { width: 14, height: 14, backgroundColor: "#D9B46A", borderRadius: 7 },
  skirting: { position: "absolute", left: 0, right: 0, bottom: 0, height: 18 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 20, lineHeight: 25 },
  part: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21 },
  pairs: { flexDirection: "row", gap: 12, paddingTop: 20, paddingHorizontal: 20 },
  pair: { flex: 1, gap: 8 },
  sample: { height: 78, padding: 4, borderWidth: 2, borderColor: colors.floor },
  sampleTop: { flex: 2, borderWidth: 1, borderBottomWidth: 0, borderColor: colors.sunk },
  sampleWall: {
    flex: 5,
    flexDirection: "row",
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.sunk,
  },
  pairName: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.muted,
  },
  foot: { flexDirection: "row", paddingTop: 14, paddingHorizontal: 20 },
});
