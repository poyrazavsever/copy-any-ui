import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, PLANS, type Plan, WEATHER } from "./data";
import { Big, Foot } from "./parts";
import { Route } from "./route";
import { colors, fonts, tight } from "./theme";

type Props = {
  plan: Plan;
  last: string;
  onPick: (plan: Plan) => void;
  onStart: () => void;
};

/** Three runs for today. The one you pick fills the page. */
export function Ready({ plan, last, onPick, onStart }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min((width - 56) / 2.78, height * 0.19);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 14 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <Text maxFontSizeMultiplier={1.3} style={styles.small}>
            {WEATHER}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.small}>
            {last}
          </Text>
        </View>

        <View style={styles.minutes}>
          <Big
            value={`${plan.minutes}`}
            unit="min"
            size={size}
            says={`${plan.name} run, ${plan.minutes} minutes`}
          />
        </View>
        <Text maxFontSizeMultiplier={1.3} style={styles.far}>
          {plan.km} km at {clock((plan.minutes * 60) / plan.km)} per km
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.way}>
          {plan.way}
        </Text>

        <Route plan={plan} />

        <View role="radiogroup" aria-label="Run for today" style={styles.runs}>
          {PLANS.map((one) => {
            const on = one.id === plan.id;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-label={`${one.name}, ${one.minutes} minutes, ${one.km} kilometres`}
                onPress={() => onPick(one)}
                style={({ pressed }) => [styles.run, on && styles.on, pressed && { opacity: 0.6 }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[
                    styles.name,
                    { fontSize: Math.min(16, width * 0.042) },
                    on && styles.nameOn,
                  ]}
                >
                  {one.name}
                </Text>
                <Text maxFontSizeMultiplier={1.1} style={styles.small}>
                  {one.minutes} min
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.foot}>
        <Foot label="Start running" back={colors.cobalt} front={colors.white} onPress={onStart} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 16 },
  top: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  minutes: { marginTop: 22 },
  far: {
    ...tight,
    marginTop: 14,
    fontFamily: fonts.strong,
    fontSize: 19,
    lineHeight: 26,
    color: colors.ink,
  },
  way: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  runs: { flexDirection: "row", gap: 8 },
  run: { flex: 1, minHeight: 68, paddingTop: 12, borderTopWidth: 5, borderTopColor: colors.line },
  on: { borderTopColor: colors.cobalt },
  name: { ...tight, fontFamily: fonts.wide, lineHeight: 23, color: colors.muted },
  nameOn: { color: colors.cobalt },
  foot: { flexDirection: "row" },
});
