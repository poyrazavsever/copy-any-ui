import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { useFonts } from "expo-font";
import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Member } from "./hopper";
import { Stage } from "./stage";
import { colors, fonts, tight } from "./theme";

const CREW: Member[] = [
  { id: "fern", name: "Fern", picture: require("./pictures/fern.webp"), background: "#F9B4CF" },
  { id: "rusk", name: "Rusk", picture: require("./pictures/rusk.webp"), background: "#A6D3F8" },
  { id: "dune", name: "Dune", picture: require("./pictures/dune.webp"), background: "#86C7B0" },
  { id: "pip", name: "Pip", picture: require("./pictures/pip.webp"), background: "#BBA4F5" },
  { id: "kobb", name: "Kobb", picture: require("./pictures/kobb.webp"), background: "#FF9474" },
];

/** Before the last step, where you pick who you are. `shift` moves the character to the side. */
const STEPS = [
  { says: "The bins know\nwhose turn\nit is.", member: CREW[4], shift: 0.17 },
  { says: "Busy week? Swap a chore with a friend.", member: CREW[3], shift: -0.17 },
];
const LAST = STEPS.length;

export default function OnboardingCrew() {
  const [ready] = useFonts({ Nunito_800ExtraBold, Nunito_900Black });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState({ step: 0, direction: 1 });
  const [me, setMe] = useState(CREW[0]);
  const [done, setDone] = useState(false);
  const size = Math.min(width * 0.122, height * 0.06, 50);
  const step = STEPS[at.step];

  if (!ready) return <View style={[styles.screen, { backgroundColor: CREW[4].background }]} />;

  const go = (to: number) => {
    if (to < 0 || to > LAST || to === at.step) return;
    setAt({ step: to, direction: to > at.step ? 1 : -1 });
    setDone(false);
  };
  const pick = (member: Member) => {
    setAt({ step: LAST, direction: CREW.indexOf(member) > CREW.indexOf(me) ? 1 : -1 });
    setMe(member);
    setDone(false);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Stage
        member={step?.member ?? me}
        direction={at.direction}
        tall={step ? 1.2 : 1.08}
        shift={step?.shift ?? 0}
        cheer={done}
        onSwipe={(direction) => go(at.step + direction)}
      >
        <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
          {at.step > 0 && (
            <Pressable
              role="button"
              aria-label="Back"
              onPress={() => go(at.step - 1)}
              style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
            >
              <ArrowLeft size={28} strokeWidth={3} color={colors.ink} />
            </Pressable>
          )}
          {step && (
            <Pressable
              role="button"
              onPress={() => go(LAST)}
              style={({ pressed }) => [styles.skip, pressed && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.4} style={styles.skipText}>
                Skip
              </Text>
            </Pressable>
          )}
        </View>

        <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
          {/* Always as tall as three lines, so the ground stays where it is. */}
          <View style={[styles.words, { minHeight: size * 3.1 }]}>
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.15}
              style={[styles.title, { fontSize: size, lineHeight: size * 1.03 }]}
            >
              {step?.says ?? "Who are you?"}
            </Text>
            {!step && (
              <View role="radiogroup" aria-label="Your character" style={styles.crew}>
                {CREW.map((member) => (
                  <Pressable
                    key={member.id}
                    role="radio"
                    aria-checked={member.id === me.id}
                    aria-label={member.name}
                    onPress={() => pick(member)}
                    style={[styles.spot, member.id === me.id && styles.mine]}
                  >
                    <Image
                      alt=""
                      source={member.picture}
                      contentFit="contain"
                      style={styles.face}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
          <Pressable
            role="button"
            onPress={() => (step ? go(at.step + 1) : setDone(true))}
            style={({ pressed }) => [styles.next, pressed && { opacity: 0.85 }]}
          >
            <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.nextText}>
              {step ? "Next" : done ? `Hello, ${me.name}` : `I'm ${me.name}`}
            </Text>
          </Pressable>
        </View>
      </Stage>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { flexDirection: "row", minHeight: 52, paddingHorizontal: 12, zIndex: 1 },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  skip: { minHeight: 48, justifyContent: "center", marginLeft: "auto", paddingHorizontal: 12 },
  skipText: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  bottom: { gap: 22, paddingHorizontal: 24, paddingTop: 14 },
  words: { justifyContent: "space-between", gap: 12 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.ink },
  crew: { flexDirection: "row", justifyContent: "space-between" },
  spot: {
    width: "18%",
    maxWidth: 66,
    aspectRatio: 1,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "transparent",
    borderRadius: 33,
    backgroundColor: colors.spot,
  },
  mine: { borderColor: colors.ink },
  face: { position: "absolute", left: "-8%", top: "0%", width: "116%", height: "116%" },
  next: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    backgroundColor: colors.ink,
  },
  nextText: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.onInk },
});
