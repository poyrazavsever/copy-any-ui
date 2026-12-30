import { Check } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Build, buildPrice, MOST_PATTIES, money, PRICES } from "./data";
import { MainButton, Stepper, TopBar } from "./parts";
import { Stack } from "./stack";
import { colors, fonts, tight } from "./theme";

type Props = {
  build: Build;
  onBuild: (build: Build) => void;
  onAdd: () => void;
  onBack: () => void;
};

export function BurgerPage({ build, onBuild, onAdd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}>
        <TopBar title="Build your own" onBack={onBack} />
        <View style={styles.stage}>
          <Stack build={build} />
        </View>
        <View style={styles.rows}>
          <Row name="Cheese patty" cents={PRICES.patty}>
            <Stepper
              name="patty"
              count={build.patties}
              least={1}
              most={MOST_PATTIES}
              onChange={(by) => onBuild({ ...build, patties: build.patties + by })}
            />
          </Row>
          <Toggle
            name="Tomato"
            cents={PRICES.tomato}
            on={build.tomato}
            onPress={() => onBuild({ ...build, tomato: !build.tomato })}
          />
          <Toggle
            name="Onion"
            cents={PRICES.onion}
            on={build.onion}
            onPress={() => onBuild({ ...build, onion: !build.onion })}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <MainButton word="Add to basket" price={money(buildPrice(build))} onPress={onAdd} />
      </View>
    </View>
  );
}

function Row({ name, cents, children }: { name: string; cents: number; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.price}>{money(cents)}</Text>
      {children}
    </View>
  );
}

type ToggleProps = { name: string; cents: number; on: boolean; onPress: () => void };

function Toggle({ name, cents, on, onPress }: ToggleProps) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`${name}, ${money(cents)}`}
      onPress={onPress}
      style={({ pressed }) => pressed && { opacity: 0.6 }}
    >
      <Row name={name} cents={cents}>
        <View style={[styles.box, on && styles.boxOn]}>
          {on && <Check size={20} strokeWidth={3} color={colors.onMustard} />}
        </View>
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
  stage: { flex: 1, paddingTop: 8, paddingBottom: 18 },
  rows: { paddingHorizontal: 20 },
  row: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  name: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.cream },
  price: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  box: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#8A7462",
    borderRadius: 8,
  },
  boxOn: { borderColor: colors.mustard, backgroundColor: colors.mustard },
  foot: { paddingTop: 10, paddingHorizontal: 16 },
});
