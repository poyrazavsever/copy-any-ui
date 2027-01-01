import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { BirdShape, sizeOf } from "./bird-shape";
import { type BirdId, birdOf, MONTHS, type Note } from "./data";
import { colors, fonts, tight } from "./theme";

const MovingPath = Animated.createAnimatedComponent(Path);
const LABEL = 62;
/** Where the first bird of each month stands, so nobody stands right under somebody else. */
const FIRST = [0.3, 1.6, 0, 0.9, 0.2, 1.3, 0.1, 2.6, 0.4, 0.8, 0, 0];
/** When the new bird touches the wire, in milliseconds after the page opens. */
const LANDS = 1050;
const DIP = 9;

type Props = {
  month: number;
  notes: Note[];
  width: number;
  height: number;
  fresh?: number | undefined;
  onBird: (id: BirdId) => void;
};

/** One month: a wire with everyone who was there. A bird that lands makes it swing. */
export function Wire({ month, notes, width, height, fresh, onBird }: Props) {
  const still = useReducedMotion();
  const dip = useSharedValue(0);
  const lands = notes.some((one) => one.id === fresh) && !still;
  const line = width - LABEL;
  const slot = Math.min(78, line / Math.max(4, notes.length));
  const before = Math.min(FIRST[month] ?? 0, line / slot - notes.length) * slot;

  useEffect(() => {
    if (!lands) return;
    dip.set(
      withDelay(
        LANDS,
        withSequence(
          withTiming(DIP, { duration: 110 }),
          withSpring(0, { stiffness: 190, damping: 5, mass: 0.8 }),
        ),
      ),
    );
  }, [lands, dip]);

  const wire = useAnimatedProps(() => ({
    d: `M0 ${DIP * 2}Q${line / 2} ${DIP * 2 + dip.get() * 2} ${line} ${DIP * 2}`,
  }));

  return (
    <View style={{ height }}>
      <Text maxFontSizeMultiplier={1} style={styles.month}>
        {MONTHS[month]?.slice(0, 3)}
      </Text>
      <Svg
        width={line}
        height={DIP * 4}
        style={[styles.wire, { left: LABEL, top: height - 1.25 - DIP * 2 }]}
      >
        <MovingPath animatedProps={wire} stroke={colors.green} strokeWidth={2.5} fill="none" />
      </Svg>
      {notes.map((note, index) => (
        <Perched
          key={note.id}
          id={note.bird}
          label={`${birdOf(note.bird).name}, ${MONTHS[month]}`}
          left={LABEL + before + index * slot}
          slot={slot}
          height={height}
          // The wire hangs lowest in the middle.
          share={shareAt((before + (index + 0.5) * slot) / line)}
          dip={dip}
          lands={lands && note.id === fresh}
          onPress={() => onBird(note.bird)}
        />
      ))}
    </View>
  );
}

/** How much of the dip reaches a bird, 0 at the ends and 1 in the middle. */
const shareAt = (along: number) => 4 * along * (1 - along);

type PerchedProps = {
  id: BirdId;
  label: string;
  left: number;
  slot: number;
  height: number;
  share: number;
  dip: SharedValue<number>;
  lands: boolean;
  onPress: () => void;
};

function Perched({ id, label, left, slot, height, share, dip, lands, onPress }: PerchedProps) {
  const tall = birdOf(id).wire * 1.15;
  const { width, height: full } = sizeOf(id, tall);
  const way = useSharedValue(lands ? 0 : 1);

  useEffect(() => {
    if (!lands) return;
    way.set(
      withDelay(300, withTiming(1, { duration: LANDS - 300, easing: Easing.out(Easing.quad) })),
    );
  }, [lands, way]);

  // Comes down in a curve from the upper left, nose first, and rights itself on the wire.
  const fly = useAnimatedStyle(() => {
    const left = 1 - way.get();
    return {
      transform: [
        { translateX: -left * 330 },
        { translateY: dip.get() * share - left * left * 420 },
        { rotate: `${left * 24}deg` },
      ],
    };
  });

  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.touch,
        { left, width: slot, height },
        pressed && { opacity: 0.55 },
      ]}
    >
      <Animated.View style={[{ width, height: full, marginBottom: tall - full }, fly]}>
        <BirdShape id={id} tall={tall} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  month: {
    ...tight,
    position: "absolute",
    left: 20,
    bottom: -9,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 20,
    color: colors.green,
  },
  wire: { position: "absolute" },
  touch: { position: "absolute", top: 0, alignItems: "center", justifyContent: "flex-end" },
});
