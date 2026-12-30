import { ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COMPANIES, type CompanyId, change, money, worth } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  owned: Record<CompanyId, number>;
  cash: number;
  onOpen: (id: CompanyId) => void;
};

export function Portfolio({ owned, cash, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const total = COMPANIES.reduce((sum, one) => sum + worth(one, owned[one.id]), cash);
  const size = Math.min(width * 0.175, height * 0.095, 74);

  return (
    <ScrollView style={styles.page} bounces={false} contentContainerStyle={styles.content}>
      <View style={[styles.top, { paddingTop: insets.top + (height < 640 ? 18 : 36) }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.total, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {money(total)}
        </Text>
        <Text style={styles.cash}>{money(cash)} of it is cash, ready to use</Text>
      </View>

      {/* One full band of colour per company; the last one runs under the home bar. */}
      {COMPANIES.map((company, index) => (
        <Pressable
          key={company.id}
          role="button"
          aria-label={`${company.name}, ${money(worth(company, owned[company.id]))}. Open`}
          onPress={() => onOpen(company.id)}
          style={({ pressed }) => [
            styles.band,
            { backgroundColor: colors[company.color] },
            index === COMPANIES.length - 1 && { paddingBottom: insets.bottom + 14 },
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.names}>
            <Text maxFontSizeMultiplier={1.4} style={styles.name}>
              {company.name}
            </Text>
            <ArrowRight size={24} strokeWidth={2} color={colors.dark} />
          </View>
          <View style={styles.names}>
            <Text style={styles.small}>{money(worth(company, owned[company.id]))}</Text>
            <Text style={styles.small}>{change(company.prices.Year)} this year</Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ground },
  content: { flexGrow: 1 },
  top: { paddingHorizontal: 24, paddingBottom: 34 },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -2.4,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  cash: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  band: {
    flexGrow: 1,
    minHeight: 104,
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  names: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: colors.dark,
  },
  small: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 23,
    fontVariant: ["tabular-nums"],
    color: colors.dark,
  },
});
