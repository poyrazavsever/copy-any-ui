import { Image } from "expo-image";
import { Ticket } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, KINDS, NOW, type Tickets, TONIGHT } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { tickets: Tickets; onOpen: (id: string) => void; onTicket: (id: string) => void };

/** The evening from top to bottom, each thing to do at its hour. */
export function Tonight({ tickets, onOpen, onTicket }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [kind, setKind] = useState(KINDS[0]);
  const held = TONIGHT.find((event) => tickets[event.id]);
  const shown = TONIGHT.filter((event) => kind === "All" || event.kind === kind);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
    >
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          Tonight
        </Text>
        {held && (
          <IconButton
            icon={Ticket}
            label={`Your ticket for ${held.title}`}
            lemon
            onPress={() => onTicket(held.id)}
          />
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        role="tablist"
        contentContainerStyle={styles.kinds}
      >
        {KINDS.map((name) => (
          <Pressable
            key={name}
            role="tab"
            aria-selected={name === kind}
            onPress={() => setKind(name)}
            style={styles.kind}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.kindName, name === kind && { color: colors.lemon }]}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.line}>
        <View style={styles.rail} />
        <View style={styles.now}>
          <View style={styles.dot} />
          <Text style={styles.nowWord}>{clock(NOW)} now</Text>
        </View>
        {shown.map((event) => (
          <Pressable
            key={event.id}
            role="button"
            aria-label={`${clock(event.starts)}, ${event.title}, ${event.place}`}
            onPress={() => onOpen(event.id)}
            style={({ pressed }) => [styles.event, pressed && { opacity: 0.75 }]}
          >
            <Image
              source={event.picture}
              alt=""
              contentFit="cover"
              contentPosition={{ top: event.focus, left: "50%" }}
              style={[styles.band, { height: Math.min(170, height * 0.2) }]}
            />
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.2} style={styles.hour}>
                {clock(event.starts)}
              </Text>
              <View style={styles.what}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {event.title}
                </Text>
                <Text style={styles.place}>
                  {event.place}, {event.ways[0].minutes} min walk
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const RAIL = 27;

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 60,
    lineHeight: 66,
    letterSpacing: -2.4,
    color: colors.white,
  },
  kinds: { paddingHorizontal: 10, marginTop: 4 },
  kind: { minHeight: 48, minWidth: 48, justifyContent: "center", paddingHorizontal: 10 },
  kindName: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.haze },
  line: { marginTop: 10 },
  rail: {
    position: "absolute",
    left: RAIL,
    top: 14,
    bottom: 40,
    width: 2,
    backgroundColor: colors.line,
  },
  now: { flexDirection: "row", alignItems: "center", gap: 14, paddingLeft: RAIL - 6 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.lemon },
  nowWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 28, color: colors.lemon },
  event: { marginTop: 16 },
  band: { marginLeft: RAIL, backgroundColor: colors.lilac },
  words: {
    flexDirection: "row",
    gap: 14,
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 20,
  },
  hour: {
    ...tight,
    width: 76,
    fontFamily: fonts.heavy,
    fontSize: 25,
    lineHeight: 30,
    backgroundColor: colors.night,
    color: colors.white,
  },
  what: { flex: 1, gap: 2 },
  name: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.6,
    color: colors.white,
  },
  place: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.haze },
});
