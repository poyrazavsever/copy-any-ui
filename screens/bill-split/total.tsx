import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BILL, FRIENDS, type Friend, type FriendId, money } from "./data";
import { BigButton, Face } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  joined: FriendId[];
  cents: number[];
  onJoin: (id: FriendId) => void;
  onNext: () => void;
};

export function Total({ joined, cents, onJoin, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.215, height * 0.115, 96);
  const face = Math.min((width - 48 - 24) / 2, height * 0.185);
  const alone = joined.length === 0;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + (height < 640 ? 12 : 26),
          paddingHorizontal: 24,
          paddingBottom: 16,
        }}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.05}
          style={[styles.total, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {money(BILL.cents)}
        </Text>
        <Text style={styles.what}>
          {BILL.what}.{"\n"}You paid. Who was there?
        </Text>
        <View style={styles.faces}>
          {FRIENDS.map((friend) => (
            <Seat
              key={friend.id}
              friend={friend}
              size={face}
              on={joined.includes(friend.id)}
              onPress={() => onJoin(friend.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View aria-live="polite">
          <Text maxFontSizeMultiplier={1.2} style={styles.each}>
            {money(cents[1] ?? BILL.cents)}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.small}>
            {alone ? "all yours" : "each"}
          </Text>
        </View>
        <View style={styles.next}>
          <BigButton
            off={alone}
            word={alone ? "Tap a face" : `Split ${joined.length + 1} ways`}
            onPress={onNext}
          />
        </View>
      </View>
    </View>
  );
}

type SeatProps = { friend: Friend; size: number; on: boolean; onPress: () => void };

/** A friend who sits at the table or not. Joining gives the portrait a small hop. */
function Seat({ friend, size, on, onPress }: SeatProps) {
  const still = useReducedMotion();
  const style = useAnimatedStyle(() => {
    const scale = on ? 1 : 0.84;
    return {
      transform: [{ scale: still ? scale : withSpring(scale, { stiffness: 260, damping: 15 }) }],
    };
  });
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={friend.name}
      onPress={onPress}
      style={styles.seat}
    >
      <Animated.View style={style}>
        <View style={!on && { opacity: 0.45 }}>
          <Face friend={friend} size={size} ground={colors.cream} />
        </View>
        {on && (
          <View style={styles.check}>
            <Check size={20} strokeWidth={3} color={colors.onBrown} />
          </View>
        )}
      </Animated.View>
      <Text maxFontSizeMultiplier={1.3} style={styles.name}>
        {friend.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.tangerine },
  total: { ...tight, fontFamily: fonts.display, letterSpacing: -3.5, color: colors.brown },
  what: {
    ...tight,

    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.brown,
  },
  faces: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "space-evenly",
    justifyContent: "space-between",
    rowGap: 14,
    paddingTop: 18,
  },
  seat: { width: "47%", alignItems: "center", gap: 8 },
  check: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brown,
    borderWidth: 4,
    borderColor: colors.tangerine,
    borderRadius: 20,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.brown },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    paddingTop: 10,
    paddingHorizontal: 24,
    backgroundColor: colors.tangerine,
  },
  each: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.8,
    color: colors.brown,
  },
  small: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 22, color: colors.brown },
  next: { flex: 1 },
});
