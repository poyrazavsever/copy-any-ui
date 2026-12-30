import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CATEGORIES,
  type Category,
  type CategoryId,
  MONTH,
  money,
  of,
  PAYMENTS,
  perDay,
  sum,
  weekday,
} from "./data";
import { DayChart } from "./day-chart";
import { colors, fonts, tight } from "./theme";

const DAYS = perDay(PAYMENTS);
const TOTAL = sum(PAYMENTS);

type Props = { day: number; onDay: (day: number) => void; onOpen: (id: CategoryId) => void };

export function Month({ day, onDay, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.19, height * 0.1, 80);
  const spent = DAYS[day - 1] ?? 0;
  const names = PAYMENTS.filter((payment) => payment.day === day).map((payment) => payment.name);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + (height < 640 ? 12 : 22),
        paddingBottom: Math.max(insets.bottom, 16),
        paddingHorizontal: 20,
      }}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.total, { fontSize: size, lineHeight: size * 1.12 }]}
      >
        {money(TOTAL)}
      </Text>
      <Text style={styles.note}>spent in {MONTH.name}</Text>

      <View style={styles.chart}>
        <DayChart
          days={DAYS}
          day={day}
          width={width - 40}
          says={`${weekday(day)} ${day}, ${money(spent)}`}
          onDay={onDay}
        />
        <View aria-live="polite" style={styles.picked}>
          <View style={styles.line}>
            <Text style={styles.day}>
              {weekday(day)} {day}
            </Text>
            <Text style={styles.day}>{money(spent)}</Text>
          </View>
          <Text numberOfLines={1} style={styles.names}>
            {names.join(", ") || "Nothing spent"}
          </Text>
        </View>
      </View>

      <Tiles height={Math.max(290, height * 0.34)} onOpen={onOpen} />
    </ScrollView>
  );
}

/** Two rows of two. Row heights and tile widths both follow the money, so area means amount. */
function Tiles({ height, onOpen }: { height: number; onOpen: (id: CategoryId) => void }) {
  const tiles = CATEGORIES.map((category) => ({ category, cents: sum(of(category.id)) }));
  const rows = [tiles.slice(0, 2), tiles.slice(2)];
  return (
    <View style={[styles.tiles, { minHeight: height }]}>
      {rows.map((row) => (
        <View
          key={row[0]?.category.id}
          style={[styles.row, { flexGrow: row.reduce((all, tile) => all + tile.cents, 0) }]}
        >
          {row.map(({ category, cents }) => (
            <Tile key={category.id} category={category} cents={cents} onOpen={onOpen} />
          ))}
        </View>
      ))}
    </View>
  );
}

type TileProps = { category: Category; cents: number; onOpen: (id: CategoryId) => void };

function Tile({ category, cents, onOpen }: TileProps) {
  const { id, name, ground, words } = category;
  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${money(cents)}. Open`}
      onPress={() => onOpen(id)}
      style={({ pressed }) => [
        styles.tile,
        { flexGrow: cents, backgroundColor: ground },
        pressed && { transform: [{ scale: 0.97 }] },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.tileName, { color: words }]}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={[styles.percent, { color: words }]}>
        {Math.round((cents / TOTAL) * 100)}%
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  total: { ...tight, fontFamily: fonts.bold, letterSpacing: -3, color: colors.navy },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.navy },
  chart: { paddingTop: 20, paddingBottom: 22 },
  picked: { minHeight: 48 },
  line: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  day: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 25,

    color: colors.navy,
  },
  names: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.navy },
  tiles: { flexGrow: 1, gap: 8 },
  row: { flexDirection: "row", flexBasis: 0, gap: 8 },
  tile: { flexBasis: 0, justifyContent: "space-between", padding: 16, borderRadius: 26 },
  tileName: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 21 },
  percent: { ...tight, fontFamily: fonts.bold, fontSize: 30, lineHeight: 36, letterSpacing: -1 },
});
