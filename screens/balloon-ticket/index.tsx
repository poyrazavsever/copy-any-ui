import { RedHatDisplay_600SemiBold } from "@expo-google-fonts/red-hat-display/600SemiBold";
import { RedHatDisplay_800ExtraBold } from "@expo-google-fonts/red-hat-display/800ExtraBold";
import { RedHatDisplay_900Black } from "@expo-google-fonts/red-hat-display/900Black";
import { RedHatMono_500Medium } from "@expo-google-fonts/red-hat-mono/500Medium";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BALLOON, Balloon } from "./balloon";
import { Edge } from "./perforation";
import { Stub } from "./stub";
import { colors, fonts, tight } from "./theme";

/** The booking. */
const FLIGHT = {
  title: "Sunrise over Arden Vale",
  takeOff: "06:10",
  day: "Sunday",
  date: "11 April",
  meet: "Mill gate, 05:30",
  flying: "Nadia and Tom",
  code: "AV 0411 07",
  reminder: "Be at the mill gate by 05:30. Bring a warm hat.",
};

export default function BalloonTicket() {
  const [ready] = useFonts({
    RedHatDisplay_600SemiBold,
    RedHatDisplay_800ExtraBold,
    RedHatDisplay_900Black,
    RedHatMono_500Medium,
  });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [checked, setChecked] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const ticket = Math.min(width - 40, 400);
  // The balloon is as big as the phone allows, once the words and the stub have their place.
  const free = height - insets.top - Math.max(insets.bottom, 14);
  const stub = Math.min(Math.max(free * 0.155, 84), 118);
  const small = height < 640;
  const words = small ? 196 : 236;
  const balloon = Math.min((ticket * 0.86) / BALLOON, (free - 8 - words - stub) / 1.07, 440);
  const above = balloon * 0.47;
  const picture = balloon * 0.6;
  const time = Math.min(ticket * 0.23, height * 0.095);

  const tear = () => {
    setChecked(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <View style={{ width: ticket, paddingTop: above }}>
          <Image
            alt=""
            source={require("./pictures/morning.webp")}
            contentFit="cover"
            contentPosition="right"
            style={[styles.picture, { height: picture }]}
          />
          <View pointerEvents="none" style={styles.balloon}>
            <Balloon height={balloon} up={checked} />
          </View>
          <View style={[styles.paper, small && styles.paperSmall]}>
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.title, { fontSize: Math.min(24, ticket * 0.072) }]}
            >
              {checked ? "You're checked in" : FLIGHT.title}
            </Text>
            <View style={styles.when}>
              <Text
                aria-label={`Take-off at ${FLIGHT.takeOff}`}
                allowFontScaling={false}
                style={[styles.time, { fontSize: time, lineHeight: time * 1.05 }]}
              >
                {FLIGHT.takeOff}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.date}>
                {FLIGHT.day}
                {"\n"}
                {FLIGHT.date}
              </Text>
            </View>
            <View style={styles.facts}>
              <Fact small={ticket < 310} label="Meet at" value={FLIGHT.meet} />
              <Fact small={ticket < 310} label="Flying" value={FLIGHT.flying} />
            </View>
          </View>
          <Edge width={ticket} color={colors.paper} side="above" />
          <View style={{ height: stub }}>
            {checked && (
              <Animated.View
                entering={still ? undefined : FadeIn.delay(620).duration(320)}
                style={styles.after}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.reminder}>
                  {FLIGHT.reminder}
                </Text>
                <Pressable
                  role="button"
                  aria-label="Undo check-in"
                  onPress={() => setChecked(false)}
                  style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
                >
                  <Text maxFontSizeMultiplier={1.2} style={styles.undoWord}>
                    Undo
                  </Text>
                </Pressable>
              </Animated.View>
            )}
            <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
              <Stub
                width={ticket}
                height={stub}
                drop={stub * 2 + insets.bottom + 60}
                torn={checked}
                code={FLIGHT.code}
                onTear={tear}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </GestureHandlerRootView>
  );
}

type FactProps = { label: string; value: string; small: boolean };

function Fact({ label, value, small }: FactProps) {
  return (
    <View style={styles.fact}>
      <Text maxFontSizeMultiplier={1.2} style={styles.label}>
        {label}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={[styles.value, small && { fontSize: 13 }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground, overflow: "hidden" },
  content: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  picture: { width: "100%", borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  balloon: { position: "absolute", top: 0, left: 0, right: 0, alignItems: "center" },
  paper: {
    gap: 14,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 5,
    backgroundColor: colors.paper,
  },
  paperSmall: { gap: 5, paddingHorizontal: 16 },
  title: { ...tight, fontFamily: fonts.bold, lineHeight: 30, color: colors.ink },
  when: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  time: { ...tight, fontFamily: fonts.display, letterSpacing: -3, color: colors.ink },
  date: {
    ...tight,
    textAlign: "right",
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.ink,
  },
  facts: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  fact: { gap: 2 },
  label: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  value: { ...tight, fontFamily: fonts.mono, fontSize: 15, lineHeight: 20, color: colors.ink },
  after: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingLeft: 22,
    paddingRight: 8,
  },
  reminder: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.onGround,
  },
  undo: { minWidth: 72, minHeight: 48, alignItems: "center", justifyContent: "center" },
  undoWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.onGround,
    textDecorationLine: "underline",
  },
});
