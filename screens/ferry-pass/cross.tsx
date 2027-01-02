import { ArrowUpDown } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  type Booking,
  type Crossing,
  clock,
  FERRY,
  ferrySays,
  find,
  from,
  other,
  roomOn,
} from "./data";
import { BigButton, Footer } from "./parts";
import { Strait } from "./strait";
import { colors, figures, fonts, tight } from "./theme";

type Props = {
  picked: string;
  ticket?: Booking;
  onPick: (id: string) => void;
  onNext: () => void;
};

const roomWords = (room: number) =>
  room === 0 ? "Full for cars" : `Room for ${room} ${room === 1 ? "car" : "cars"}`;

export function Cross({ picked, ticket, onPick, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const mine = find(picked);
  const size = Math.min(width * 0.135, height * 0.07, 58);
  const head = insets.top + 12 + size * 2.04 + 34;
  const sea = Math.max(head + 170, height * 0.56);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.sea, { minHeight: sea, paddingTop: insets.top + 12 }]}>
          <Strait width={width} height={sea} top={head} />
          <View style={styles.head}>
            <View style={styles.words}>
              <Text
                role="heading"
                aria-live="polite"
                maxFontSizeMultiplier={1.1}
                style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
              >
                {mine.from}
                {"\n"}to {other(mine.from)}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.says}>
                {ferrySays(mine.from)}
              </Text>
            </View>
            <Pressable
              role="button"
              aria-label={`Swap, leave from ${other(mine.from)}`}
              onPress={() => onPick(from(other(mine.from))[0].id)}
              style={({ pressed }) => [styles.swap, pressed && { opacity: 0.75 }]}
            >
              <ArrowUpDown size={24} strokeWidth={2.4} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <View role="radiogroup" aria-label="Next crossings">
          {from(mine.from).map((crossing) => (
            <Row
              key={crossing.id}
              crossing={crossing}
              room={roomOn(crossing, ticket)}
              on={crossing.id === picked}
              onPress={() => onPick(crossing.id)}
            />
          ))}
        </View>
      </ScrollView>
      <Footer ground={colors.white}>
        <BigButton
          word={ticket?.crossing === picked ? "Open my ticket" : `Take the ${clock(mine.leaves)}`}
          onPress={onNext}
        />
      </Footer>
    </View>
  );
}

type RowProps = { crossing: Crossing; room: number; on: boolean; onPress: () => void };

function Row({ crossing, room, on, onPress }: RowProps) {
  const lands = clock(crossing.leaves + FERRY.takes);
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-label={`${clock(crossing.leaves)}, arrives ${lands}. ${roomWords(room)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && { opacity: 0.7 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.time}>
        {clock(crossing.leaves)}
      </Text>
      <View style={styles.words}>
        <Text style={styles.lands}>Arrives {lands}</Text>
        <Text style={[styles.room, room === 0 && { color: colors.buoy }]}>{roomWords(room)}</Text>
      </View>
      <View style={[styles.ring, on && styles.ringOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1 },
  sea: { overflow: "hidden", backgroundColor: colors.sea },
  head: { flexDirection: "row", gap: 12, paddingLeft: 24, paddingRight: 20 },
  words: { flex: 1 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.white },
  says: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 22,
    color: colors.onSea,
  },
  swap: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: colors.white,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    minHeight: 70,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  rowOn: { backgroundColor: colors.foam },
  time: {
    ...tight,
    ...figures,
    minWidth: 84,
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  lands: {
    ...tight,
    ...figures,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  room: { ...tight, fontFamily: fonts.strong, fontSize: 15, lineHeight: 21, color: colors.ink },
  ring: { width: 24, height: 24, borderWidth: 2, borderColor: colors.paint, borderRadius: 12 },
  ringOn: { borderWidth: 8, borderColor: colors.sea },
});
