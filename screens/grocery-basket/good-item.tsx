import { Image } from "expo-image";
import { Minus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  ZoomIn,
  ZoomOut,
} from "react-native-reanimated";
import { euros, type Good } from "./goods";
import { colors, fonts, tight } from "./theme";

type Props = {
  good: Good;
  count: number;
  /** The width of its column. */
  width: number;
  onAdd: () => void;
  onRemove: () => void;
};

/** The whole vegetable is the button. Taking one off again has its own. */
export function GoodItem({ good, count, width, onAdd, onRemove }: Props) {
  const still = useReducedMotion();
  const hop = useSharedValue(0);
  const room = width * 0.92;
  const across = Math.min(width, room * good.ratio) * good.scale;

  const add = () => {
    onAdd();
    if (still) return;
    hop.set(
      withSequence(
        withSpring(1, { stiffness: 520, damping: 20 }),
        withSpring(0, { stiffness: 260, damping: 10 }),
      ),
    );
  };

  const hopping = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.get() * -26 },
      { rotate: `${hop.get() * 7}deg` },
      { scale: 1 + hop.get() * 0.04 },
    ],
  }));

  return (
    <View style={{ width }}>
      <Pressable
        role="button"
        aria-label={`Add ${good.name}, ${euros(good.price)} ${good.per}${count ? `, ${count} in the basket` : ""}`}
        onPress={add}
      >
        <View style={[styles.stage, { height: room }]}>
          <Animated.View style={hopping}>
            <Image
              alt=""
              source={good.picture}
              style={{ width: across, height: across / good.ratio }}
            />
          </Animated.View>
        </View>
        <Text maxFontSizeMultiplier={1.4} style={styles.name}>
          {good.name}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.price}>
          {euros(good.price)} {good.per}
        </Text>
      </Pressable>

      {count > 0 && (
        <Animated.View
          entering={ZoomIn.springify().stiffness(320).damping(18)}
          exiting={ZoomOut.duration(130)}
          aria-hidden
          pointerEvents="none"
          style={styles.count}
        >
          <Text maxFontSizeMultiplier={1.1} style={styles.countText}>
            {count}
          </Text>
        </Animated.View>
      )}
      {count > 0 && (
        <Animated.View
          entering={ZoomIn.springify().stiffness(320).damping(18)}
          exiting={ZoomOut.duration(130)}
          style={styles.less}
        >
          <Pressable
            role="button"
            aria-label={`Take off one ${good.name}`}
            onPress={onRemove}
            style={({ pressed }) => [styles.touch, pressed && styles.pressed]}
          >
            <View style={styles.minus}>
              <Minus size={18} strokeWidth={3} color={colors.ink} />
            </View>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: "center", justifyContent: "center", marginBottom: 10 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.muted },
  // Beside the name, so the vegetable stays free. The touch area is larger than what you see.
  less: { position: "absolute", right: -6, bottom: 2 },
  touch: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  minus: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.quiet,
    borderRadius: 16,
  },
  pressed: { opacity: 0.6 },
  count: {
    position: "absolute",
    top: -4,
    right: 0,
    minWidth: 36,
    height: 36,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bar,
    borderRadius: 18,
  },
  countText: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
    color: colors.onBar,
  },
});
