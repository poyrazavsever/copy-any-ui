import { Package, PackageCheck } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DIARY, MOMENTS, MORNING, NOW, OUTSIDE, spell, type Visit } from "./data";
import { Pill, Top } from "./parts";
import { colors, fonts, tight } from "./theme";

/** One minute is this high, so a long quiet stretch looks long. */
const MINUTE = 0.8;
const place = (at: number) => (at - MORNING) * MINUTE;

type Props = { visit: Visit; onTaken: () => void; onDoor: () => void };

/** The day at the door as one line, morning at the top. It is thick where a parcel stood outside. */
export function Day({ visit, onTaken, onDoor }: Props) {
  const insets = useSafeAreaInsets();
  const waits = visit === "rings" || visit === "wait";
  const parcels = visit === "down" ? "One parcel is still outside" : "No parcel is outside";

  return (
    <View style={styles.page}>
      <Top title="Friday at the door" onBack={onDoor} />
      <ScrollView tabIndex={0} contentContainerStyle={styles.scroll}>
        <Text maxFontSizeMultiplier={1.3} style={styles.sum}>
          {parcels}
        </Text>
        <View style={{ height: place(NOW) + 62 }}>
          <View style={[styles.line, { top: 12, height: place(NOW) }]} />
          <View
            style={[
              styles.outside,
              { top: place(OUTSIDE.from) + 12, height: (OUTSIDE.to - OUTSIDE.from) * MINUTE },
            ]}
          />
          <View style={[styles.stood, { top: place((OUTSIDE.from + OUTSIDE.to) / 2) }]}>
            <Package size={20} strokeWidth={2} color={colors.porch} />
            <Text maxFontSizeMultiplier={1.1} style={styles.stoodWord}>
              {`Outside ${spell(OUTSIDE.to - OUTSIDE.from)}`}
            </Text>
          </View>
          {MOMENTS.map((one) => (
            <Entry key={one.at} at={one.at} who={one.who} what={one.what} />
          ))}
          <Entry now at={NOW} who="Courier" what={DIARY[visit]} />
        </View>
      </ScrollView>
      {(waits || visit === "down") && (
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          {waits ? (
            <Pill word="Go to the door" onPress={onDoor} />
          ) : (
            <Pill word="Took it in" icon={PackageCheck} onPress={onTaken} />
          )}
        </View>
      )}
    </View>
  );
}

type EntryProps = { at: number; who: string; what: string; now?: boolean };

function Entry({ at, who, what, now }: EntryProps) {
  const marked = now || at === OUTSIDE.from || at === OUTSIDE.to;
  return (
    <View style={[styles.entry, { top: place(at) }]}>
      <Text maxFontSizeMultiplier={1.1} style={[styles.time, now && { color: colors.porch }]}>
        {clock(at)}
      </Text>
      <View style={styles.rail}>
        <View
          style={[styles.dot, marked && { backgroundColor: colors.porch }, now && styles.big]}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text maxFontSizeMultiplier={1.1} style={styles.who}>
          {who}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={styles.what}>
          {what}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.dusk },
  scroll: { paddingTop: 10, paddingHorizontal: 20, paddingBottom: 20 },
  sum: { ...tight, marginBottom: 12, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
  line: { position: "absolute", left: 71, width: 2, backgroundColor: colors.edge },
  outside: { position: "absolute", left: 66, width: 12, backgroundColor: colors.porch },
  stood: {
    position: "absolute",
    left: 100,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  stoodWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.porch },
  entry: { position: "absolute", left: 0, right: 0, flexDirection: "row" },
  time: {
    ...tight,
    width: 56,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  rail: { width: 32, height: 24, alignItems: "center", justifyContent: "center", marginRight: 12 },
  dot: { width: 14, height: 14, backgroundColor: colors.white, borderRadius: 7 },
  big: { width: 24, height: 24, borderRadius: 12 },
  who: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 24, color: colors.white },
  what: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 22, color: colors.muted },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 20 },
});
