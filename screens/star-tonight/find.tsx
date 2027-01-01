import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chart } from "./chart";
import { ROUTES } from "./routes";
import { clock, heightOf, windOf } from "./sky";
import { STARS } from "./stars";
import { fonts, tight, useLook } from "./theme";

export function FindPage({ minute, first }: { minute: number; first: number }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const look = useLook();
  const [id, setId] = useState<"pole" | "sirius">("pole");
  const [step, setStep] = useState(first);
  const route = ROUTES.find((one) => one.id === id) ?? ROUTES[0];
  if (!route) return null;
  // Before the stars are up there is nothing to find, so the page waits for them.
  const at = Math.min(route.to, Math.max(route.from, minute));
  const wind = windOf(heightOf(STARS[route.from2], at).way);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 8 }}
        bounces={false}
      >
        <View role="radiogroup" aria-label="Star to find" style={styles.routes}>
          {ROUTES.map((one) => (
            <Pressable
              key={one.id}
              role="radio"
              aria-checked={one.id === id}
              onPress={() => {
                setId(one.id);
                setStep(0);
              }}
              style={styles.route}
            >
              <Text
                maxFontSizeMultiplier={1}
                style={[styles.routeWord, { color: one.id === id ? look.ice : look.muted }]}
              >
                {one.name}
              </Text>
              <View style={[styles.under, one.id === id && { backgroundColor: look.red }]} />
            </Pressable>
          ))}
        </View>
        <Chart
          key={id}
          route={route}
          step={step}
          minute={at}
          width={width}
          height={height < 640 ? 196 : height * 0.47}
        />
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.where, { color: look.muted }]}>
            Look {wind} at {clock(at)}
          </Text>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.step, { color: look.ice }]}
          >
            {route.steps[step]}
          </Text>
        </View>
      </ScrollView>
      <View style={styles.foot}>
        <Text maxFontSizeMultiplier={1.1} style={[styles.count, { color: look.muted }]}>
          {step + 1} of 3
        </Text>
        <Pressable
          role="button"
          aria-label="Step back"
          aria-disabled={step === 0}
          disabled={step === 0}
          onPress={() => setStep(step - 1)}
          style={[styles.round, { borderColor: look.line }, step === 0 && { opacity: 0.35 }]}
        >
          <ArrowLeft size={24} strokeWidth={1.6} color={look.ice} />
        </Pressable>
        <Pressable
          role="button"
          onPress={() => setStep(step === 2 ? 0 : step + 1)}
          style={({ pressed }) => [
            styles.next,
            { backgroundColor: look.red },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text maxFontSizeMultiplier={1.15} style={[styles.nextWord, { color: look.onRed }]}>
            {step === 2 ? "Once more" : "Next"}
          </Text>
          {step < 2 && <ArrowRight size={22} strokeWidth={1.8} color={look.onRed} />}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  routes: { flexDirection: "row", gap: 24, paddingHorizontal: 22 },
  route: { minHeight: 56, justifyContent: "center" },
  routeWord: {
    ...tight,
    fontFamily: fonts.thin,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.8,
  },
  under: { height: 2, marginTop: 3 },
  words: { flexGrow: 1, paddingTop: 18, paddingHorizontal: 22 },
  where: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  step: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 29, marginTop: 6 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  count: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 16 },
  round: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderRadius: 26,
  },
  next: {
    minWidth: 136,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    borderRadius: 26,
  },
  nextWord: { ...tight, fontFamily: fonts.strong, fontSize: 18 },
});
