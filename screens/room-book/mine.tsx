import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Booking, clock, DAY, NOW, roomOf, span, starts } from "./data";
import { Back, Button } from "./parts";
import { Furniture } from "./plan";
import { colors, fonts, tight } from "./theme";

type Props = {
  bookings: Booking[];
  onHere: (id: number) => void;
  onMove: (id: number, start: number) => void;
  onGiveBack: (booking: Booking) => void;
  onBack: () => void;
};

/** What is yours today. The room of this hour stands large, the later ones below. */
export function Mine({ bookings, onHere, onMove, onGiveBack, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [note, setNote] = useState("");
  const [moving, setMoving] = useState(-1);
  const mine = bookings
    .filter((one) => one.mine && one.end > NOW)
    .sort((a, b) => a.start - b.start);
  const now = mine.find((one) => one.start <= NOW);
  const later = mine.filter((one) => one !== now);
  const room = now && roomOf(now.room);
  const plan = room
    ? Math.min((width * 0.42) / room.at[2], Math.min(200, height * 0.25) / room.at[3])
    : 1;

  const giveBack = (one: Booking) => {
    onGiveBack(one);
    setNote(
      one.start <= NOW
        ? `${roomOf(one.room).name} is free again, ${one.end - NOW} minutes early.`
        : `${roomOf(one.room).name} is free again at ${clock(one.start)}.`,
    );
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 6,
          paddingBottom: Math.max(insets.bottom, 20),
          paddingHorizontal: 20,
        }}
      >
        <View style={styles.top}>
          <Back onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {DAY.name}
          </Text>
        </View>
        {now && room && (
          <View style={styles.now}>
            <View style={styles.pair}>
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.05} style={styles.name}>
                  {room.name}
                </Text>
                <Text maxFontSizeMultiplier={1.15} style={styles.span}>
                  {span(now)}
                </Text>
                <Text maxFontSizeMultiplier={1.15} style={styles.left}>
                  {`${now.end - NOW} minutes left`}
                </Text>
              </View>
              <View style={{ width: room.at[2] * plan, height: room.at[3] * plan }}>
                <Furniture room={room} scale={plan} dark />
              </View>
            </View>
            <View style={styles.buttons}>
              {now.here ? (
                <View style={styles.here}>
                  <Check size={20} strokeWidth={2.6} color={colors.apricot} />
                  <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.hereWord}>
                    You are here
                  </Text>
                </View>
              ) : (
                <Button word="I am here" look="apricot" onPress={() => onHere(now.id)} />
              )}
              <Button word="Give it back" look="clear" onPress={() => giveBack(now)} />
            </View>
          </View>
        )}
        {note !== "" && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.note}>
            {note}
          </Text>
        )}
        {later.map((one) => (
          <View key={one.id} style={styles.later}>
            <View style={styles.row}>
              <Text maxFontSizeMultiplier={1.1} style={[styles.small, { flex: 1 }]}>
                {roomOf(one.room).name}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.when}>
                {span(one)}
              </Text>
            </View>
            {moving === one.id ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.times}>
                {starts(bookings, one.room, one.end - one.start, one.id)
                  .filter((start) => start !== one.start)
                  .map((start) => (
                    <Pressable
                      key={start}
                      role="button"
                      aria-label={`Move to ${clock(start)}`}
                      onPress={() => {
                        onMove(one.id, start);
                        setMoving(-1);
                        setNote(`${roomOf(one.room).name} is yours at ${clock(start)} now.`);
                      }}
                      style={({ pressed }) => [styles.start, pressed && { opacity: 0.7 }]}
                    >
                      <Text maxFontSizeMultiplier={1.1} style={styles.startWord}>
                        {clock(start)}
                      </Text>
                    </Pressable>
                  ))}
              </ScrollView>
            ) : (
              <View style={styles.buttons}>
                <Button word="Move" look="fog" onPress={() => setMoving(one.id)} />
                <Button word="Give it back" look="fog" onPress={() => giveBack(one)} />
              </View>
            )}
          </View>
        ))}
        {mine.length === 0 && (
          <Text maxFontSizeMultiplier={1.1} style={styles.none}>
            No room is yours today
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.fog },
  top: { flexDirection: "row", alignItems: "center", gap: 14, paddingBottom: 20 },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.forest },
  now: { padding: 20, backgroundColor: colors.forest, borderRadius: 24 },
  pair: { flexDirection: "row", paddingBottom: 18 },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -1.4,
    color: colors.white,
  },
  span: {
    ...tight,
    paddingTop: 4,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 26,
    color: colors.apricot,
  },
  left: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.onForest },
  buttons: { flexDirection: "row", gap: 8 },
  here: { flexGrow: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 54 },
  hereWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.white },
  note: {
    ...tight,
    paddingTop: 16,
    paddingHorizontal: 4,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.forest,
  },
  later: { gap: 14, marginTop: 16, padding: 20, backgroundColor: colors.white, borderRadius: 24 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  small: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.forest },
  when: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.forest },
  times: { marginHorizontal: -20, paddingHorizontal: 20 },
  start: {
    minWidth: 74,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    backgroundColor: colors.apricot,
    borderRadius: 16,
  },
  startWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.forest },
  none: {
    ...tight,
    paddingTop: 20,
    fontFamily: fonts.strong,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.forest,
  },
});
