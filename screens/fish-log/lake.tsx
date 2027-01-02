import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { closedText, countUp, type Day, type KindId, kindOf, LAKE } from "./data";
import { Foot } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Water } from "./water";

type Props = {
  days: Day[];
  kind: KindId;
  onKind: (id: KindId) => void;
  onNote: () => void;
  onYear: () => void;
};

export function LakePage({ days, kind, onKind, onNote, onYear }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  /** The water takes the height the words leave free. */
  const [room, setRoom] = useState(0);
  const fish = kindOf(kind);
  const caught = countUp(days).kinds.find((one) => one.id === kind)?.count ?? 0;

  return (
    <View style={styles.page}>
      <ScrollView bounces={false} contentContainerStyle={styles.grow}>
        <View style={[styles.sky, { paddingTop: insets.top + 6 }]}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.lake}>
            {LAKE.name}
          </Text>
          <Pressable
            role="button"
            onPress={onYear}
            style={({ pressed }) => [styles.year, pressed && { opacity: 0.5 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.yearWord}>
              This year
            </Text>
            <ChevronRight size={20} strokeWidth={2.4} color={colors.ink} />
          </Pressable>
        </View>
        <View style={styles.water} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
          {room > 0 && <Water width={width} height={room} kind={kind} onKind={onKind} />}
        </View>
        <View aria-live="polite" style={styles.about}>
          <View style={styles.title}>
            <Text maxFontSizeMultiplier={1.15} style={styles.name}>
              {fish.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.caught}>
              {caught === 0 ? "None yet" : `${caught} this year`}
            </Text>
          </View>
          <Fact name="Depth" value={`${fish.depth[0]} to ${fish.depth[1]} m`} />
          <Fact name="Size" value={`${fish.size[0]} to ${fish.size[1]} cm`} />
          <Fact name="Closed" value={closedText(fish)} />
          <Text maxFontSizeMultiplier={1.3} style={styles.rules}>
            Sample season. Check your local rules.
          </Text>
        </View>
      </ScrollView>
      <Foot word={`Note ${fish.one}`} onPress={onNote} />
    </View>
  );
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text maxFontSizeMultiplier={1.3} style={styles.factName}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.factValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  grow: { flexGrow: 1 },
  sky: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    // Room for the far bank and the boat.
    paddingBottom: 48,
    paddingHorizontal: 20,
    backgroundColor: colors.sky,
  },
  lake: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.strong,
    fontSize: 32,
    lineHeight: 44,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  year: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 2, marginRight: -4 },
  yearWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
  water: { flex: 1, minHeight: 270 },
  about: { paddingTop: 16, paddingHorizontal: 20 },
  title: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  caught: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  fact: { flexDirection: "row", paddingVertical: 3 },
  factName: { ...tight, width: 84, fontFamily: fonts.body, fontSize: 17, color: colors.inkSoft },
  factValue: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  rules: { ...tight, fontFamily: fonts.body, fontSize: 14, marginTop: 4, color: colors.inkSoft },
});
