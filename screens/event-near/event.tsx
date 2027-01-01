import { Image } from "expo-image";
import { ChevronLeft, Footprints, TramFront } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, euro, type Happening } from "./data";
import { Button, IconButton, Initial } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { event: Happening; held: boolean; onTicket: () => void; onBack: () => void };

/** One thing to do: when, where, who you know there, and when to leave. */
export function EventPage({ event, held, onTicket, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const [by, setBy] = useState(0);
  const way = event.ways[by] ?? event.ways[0];
  const tall = Math.min(430, height * 0.44);

  // The picture stays behind a little, and grows when you pull the page down.
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((scroll) => y.set(scroll.contentOffset.y));
  const picture = useAnimatedStyle(() => {
    if (still) return {};
    const at = y.get();
    return {
      transform: [
        { translateY: at > 0 ? at * 0.35 : at / 2 },
        { scale: at < 0 ? 1 - at / tall : 1 },
      ],
    };
  });

  return (
    <View style={styles.page}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>
        <View style={{ height: tall }}>
          <Animated.View style={[StyleSheet.absoluteFill, picture]}>
            <Image source={event.picture} alt="" contentFit="cover" style={styles.picture} />
          </Animated.View>
        </View>
        <View style={styles.body}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {event.title}
          </Text>
          <Text style={styles.line}>{event.line}</Text>

          <Row
            name="When"
            value={`${clock(event.starts)} to ${clock(event.ends)}, doors ${clock(event.doors)}`}
          />
          <Row name="Where" value={`${event.place}, ${event.street}`} />

          <View style={styles.row}>
            <Text style={styles.label}>Who</Text>
            <View style={styles.who}>
              <View style={styles.faces}>
                {event.friends.map((name) => (
                  <View key={name} style={styles.face}>
                    <Initial name={name} />
                  </View>
                ))}
              </View>
              <Text style={styles.value}>
                {event.friends.join(", ")} and {event.others} more
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Route</Text>
            <View style={styles.who}>
              <View role="radiogroup" aria-label="How to get there" style={styles.ways}>
                {event.ways.map((other, i) => {
                  const Icon = other.by === "Walk" ? Footprints : TramFront;
                  const color = i === by ? colors.ink : colors.white;
                  return (
                    <Pressable
                      key={other.by}
                      role="radio"
                      aria-checked={i === by}
                      aria-label={`${other.by}, ${other.minutes} minutes`}
                      onPress={() => setBy(i)}
                      style={[styles.way, i === by && { backgroundColor: colors.white }]}
                    >
                      <Icon size={20} strokeWidth={2.2} color={color} />
                      <Text maxFontSizeMultiplier={1.2} style={[styles.wayWord, { color }]}>
                        {other.minutes} min
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text aria-live="polite" style={styles.value}>
                Leave by {clock(event.starts - 5 - way.minutes)}. {way.how}
              </Text>
            </View>
          </View>
        </View>
      </Animated.ScrollView>

      <View style={[styles.back, { top: insets.top + 6 }]}>
        <IconButton icon={ChevronLeft} label="Back to tonight" onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          label={held ? "Show your ticket" : `Get a ticket, ${euro(event.price)}`}
          onPress={onTicket}
        />
      </View>
    </View>
  );
}

function Row({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{name}</Text>
      <Text style={[styles.value, styles.who]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  picture: { flex: 1, backgroundColor: colors.lilac },
  back: { position: "absolute", left: 16 },
  // Above the picture, which slides under it.
  body: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24, backgroundColor: colors.night },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -1.8,
    color: colors.white,
  },
  line: {
    ...tight,
    marginTop: 12,
    marginBottom: 12,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.haze,
  },
  row: { flexDirection: "row", gap: 12, paddingVertical: 14 },
  label: {
    ...tight,
    width: 64,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.haze,
  },
  value: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.white },
  who: { flex: 1, gap: 10 },
  faces: { flexDirection: "row" },
  face: { marginRight: -8 },
  ways: { flexDirection: "row", gap: 8 },
  way: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: colors.raised,
  },
  wayWord: { ...tight, fontFamily: fonts.bold, fontSize: 16 },
  foot: { paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.night },
});
