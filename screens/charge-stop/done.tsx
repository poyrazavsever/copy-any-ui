import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FEE, money, type Session, type Station, sums } from "./data";
import { Main } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { session: Session; station: Station; onClose: () => void };

export function Done({ session, station, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { kwh, energy, total, minutes, km } = sums(session, station);
  const size = Math.min(width * 0.2, height * 0.11, 84);

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (height < 640 ? 16 : 36) },
        ]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.05}
          style={[styles.km, { fontSize: size, lineHeight: size * 1.15 }]}
        >
          +{km} km
        </Text>
        <Text style={styles.where}>
          {minutes} minutes at {station.name}
        </Text>

        {/* The battery lying down: what was in it, and what came on top. */}
        <View
          role="img"
          aria-label={`From ${session.start} to ${session.now} percent`}
          style={[styles.battery, { height: Math.min(128, height * 0.145) }]}
        >
          <View style={[styles.before, { width: `${session.start}%` }]}>
            <Text maxFontSizeMultiplier={1.1} style={styles.beforeWord}>
              {session.start}%
            </Text>
          </View>
          <View style={[styles.added, { width: `${session.now - session.start}%` }]}>
            {session.now - session.start > 16 && (
              <Text maxFontSizeMultiplier={1.1} style={styles.addedWord}>
                {session.now}%
              </Text>
            )}
          </View>
        </View>

        <View style={styles.lines}>
          <Line
            name={`${kwh.toFixed(2)} kWh`}
            more={`${money(station.price)} each`}
            sum={money(energy)}
          />
          <Line name="Plugging in" sum={money(FEE)} />
          <View style={styles.total}>
            <Text style={styles.totalWord}>Paid</Text>
            <Text style={styles.totalSum}>{money(total)}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main label="Drive on" onPress={onClose} />
      </View>
    </View>
  );
}

function Line({ name, more, sum }: { name: string; more?: string; sum: string }) {
  return (
    <View style={styles.line}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{name}</Text>
        {more && <Text style={styles.more}>{more}</Text>}
      </View>
      <Text style={styles.name}>{sum}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  km: { ...tight, marginLeft: -3, fontFamily: fonts.bold, letterSpacing: -4, color: colors.ink },
  where: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.muted },
  battery: {
    flexDirection: "row",
    marginTop: 28,
    padding: 6,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  before: { justifyContent: "flex-end", padding: 8, backgroundColor: colors.ink },
  beforeWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.onGraphite },
  added: {
    alignItems: "flex-end",
    justifyContent: "flex-end",
    padding: 8,
    backgroundColor: colors.amber,
  },
  addedWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  lines: { marginTop: 24 },
  line: {
    flexDirection: "row",
    minHeight: 60,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  name: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  more: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  total: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 18,
  },
  totalWord: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  totalSum: { ...tight, fontFamily: fonts.bold, fontSize: 28, color: colors.ink },
  foot: { paddingHorizontal: 20, paddingTop: 12 },
});
