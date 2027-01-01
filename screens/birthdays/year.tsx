import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Guest, inDays } from "./data";
import { dateText, weekday } from "./dates";
import { Button } from "./parts";
import { Table } from "./table";
import { colors, fonts, tight } from "./theme";

type Props = {
  guests: Guest[];
  front: number;
  /** The card for the one in front is written. */
  ready: boolean;
  onFront: (index: number) => void;
  onOpen: () => void;
};

/** Who is next, in large letters, and the year as a table to turn. */
export function Year({ guests, front, ready, onFront, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [room, setRoom] = useState(0);
  const guest = guests[front];
  const count = guests.length;
  const size = Math.min(width * 0.2, height * 0.1, 84);
  if (!guest) return null;

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 18, paddingBottom: Math.max(insets.bottom, 14) },
      ]}
    >
      <Animated.View key={guest.id} entering={FadeIn.duration(220)} style={styles.words}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          style={[styles.name, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {guest.name}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.turns}>
          {`turns ${guest.age} on ${weekday(guest.date)}, ${dateText(guest.date)}`}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={styles.days}>
          {ready ? `${inDays(guest.days)}. The card is written` : inDays(guest.days)}
        </Text>
      </Animated.View>
      <View style={styles.table} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
        {room > 0 && (
          <Table
            guests={guests}
            front={front}
            width={width}
            height={Math.min(room, 470)}
            onFront={onFront}
          />
        )}
      </View>
      <View style={styles.foot}>
        <Arrow back label="The one before" onPress={() => onFront((front + count - 1) % count)} />
        <Button word={"Ideas and card"} onPress={onOpen} />
        <Arrow label="The next one" onPress={() => onFront((front + 1) % count)} />
      </View>
    </View>
  );
}

function Arrow(props: { back?: boolean; label: string; onPress: () => void }) {
  const Icon = props.back ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      role="button"
      aria-label={props.label}
      onPress={props.onPress}
      style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.6 }]}
    >
      <Icon size={26} strokeWidth={2.6} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.milk },
  words: { paddingHorizontal: 22 },
  name: { ...tight, fontFamily: fonts.big, letterSpacing: -1.5, color: colors.raspberry },
  turns: { ...tight, fontFamily: fonts.strong, fontSize: 21, lineHeight: 28, color: colors.ink },
  days: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.soft },
  table: { flex: 1, justifyContent: "center", overflow: "hidden" },
  foot: { flexDirection: "row", gap: 6, paddingHorizontal: 14, paddingTop: 12 },
  arrow: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 29,
    backgroundColor: colors.sky,
  },
});
