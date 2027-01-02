import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STAY } from "./data";
import { DoorKey } from "./key";
import { colors, fonts, radius, tight } from "./theme";

type HomeProps = {
  /** Which of the breakfast times is chosen. */
  breakfast: number;
  onBreakfast: (index: number) => void;
  leavesAt: string;
};

/** The room, its key, and tomorrow's breakfast. */
export function Home({ breakfast, onBreakfast, leavesAt }: HomeProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.17, height * 0.085, 76);
  // The key moves this, and the room comes closer and lighter with it.
  const door = useSharedValue(0);
  const room = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(door.get(), [0, 1], [1, 1.14]) }],
  }));
  const shade = useAnimatedStyle(() => ({ opacity: interpolate(door.get(), [0, 1], [0.18, 0]) }));

  return (
    <ScrollView contentContainerStyle={styles.page} bounces={false}>
      <View style={styles.photo}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.toLamp, room]}>
          <Image
            source={STAY.picture}
            alt="Your bed, with white pillows and a lamp beside it"
            contentFit="cover"
            contentPosition={{ left: "62%", top: "50%" }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
        <LinearGradient
          colors={["rgba(20,22,12,0.72)", "rgba(20,22,12,0)"]}
          style={styles.top}
          pointerEvents="none"
        />
        <View style={{ paddingTop: insets.top + 14 }}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.room, { fontSize: size, lineHeight: size * 1.06 }]}
          >
            {STAY.room}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.hotel}>
            {STAY.hotel}, {STAY.floor}
          </Text>
        </View>
        <DoorKey at={door} />
      </View>

      <View style={styles.stay}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.nights}>
          {STAY.nightsLeft}
        </Text>
        <Text style={styles.note}>
          Check out on {STAY.leaves} at {leavesAt}
        </Text>
      </View>

      <View style={styles.breakfast}>
        <View style={styles.words}>
          <Text style={styles.strong}>Breakfast</Text>
          <Text style={styles.note}>Tomorrow, lounge</Text>
        </View>
        <Step
          label="Earlier breakfast"
          icon={Minus}
          off={breakfast === 0}
          onPress={() => onBreakfast(breakfast - 1)}
        />
        <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.time}>
          {STAY.breakfast[breakfast]}
        </Text>
        <Step
          label="Later breakfast"
          icon={Plus}
          off={breakfast === STAY.breakfast.length - 1}
          onPress={() => onBreakfast(breakfast + 1)}
        />
      </View>
    </ScrollView>
  );
}

type StepProps = { label: string; icon: typeof Plus; off: boolean; onPress: () => void };

function Step({ label, icon: Icon, off, onPress }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (pressed || off) && { opacity: 0.4 }]}
    >
      <Icon size={20} strokeWidth={2} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.sand },
  photo: {
    flexGrow: 1,
    minHeight: 310,
    justifyContent: "space-between",
    padding: 20,
    paddingTop: 0,
    overflow: "hidden",
    backgroundColor: colors.olive,
  },
  toLamp: { transformOrigin: "70% 45%" },
  shade: { backgroundColor: colors.olive },
  top: { position: "absolute", top: 0, left: 0, right: 0, height: "55%" },
  room: { ...tight, fontFamily: fonts.serif, letterSpacing: -1.5, color: colors.onOlive },
  hotel: { ...tight, marginTop: 4, fontFamily: fonts.body, fontSize: 16, color: colors.onOlive },
  stay: { gap: 4, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 18 },
  nights: {
    ...tight,
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  breakfast: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  words: { flex: 1, gap: 2 },
  strong: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  step: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.muted,
    borderRadius: radius,
  },
  time: {
    ...tight,
    minWidth: 68,
    textAlign: "center",
    fontFamily: fonts.serif,
    fontSize: 25,
    color: colors.ink,
  },
});
