import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { length, type Night } from "./data";
import { colors, fonts, tight } from "./theme";

const LINE_AT = 480;

/** Every night as tall as it was long; nights left out shrink to a dot. */
export function Weeks({
  nights,
  fits,
}: {
  nights: (Night & { id: number })[];
  fits: (night: Night) => boolean;
}) {
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const thick = Math.min(18, (width - 48) * 0.05);
  const scale = Math.max(150, Math.min(300, height * 0.28)) / 500;

  return (
    <View style={styles.room}>
      <View style={styles.bars}>
        <View aria-hidden style={[styles.line, { bottom: LINE_AT * scale }]}>
          <Text maxFontSizeMultiplier={1.1} style={styles.eight}>
            {length(LINE_AT)}
          </Text>
        </View>
        {nights.map((night) => {
          const kept = fits(night);
          return (
            <Animated.View
              key={night.id}
              role="img"
              accessible
              aria-label={`${length(night.slept)}, ${night.rested ? "woke rested" : "not rested"}${kept ? "" : ", left out"}`}
              style={{
                width: thick,
                height: kept ? night.slept * scale : thick,
                borderRadius: thick / 2,
                backgroundColor: night.rested ? colors.moon : colors.dim,
                opacity: kept ? 1 : 0.45,
                transitionProperty: ["height", "opacity"],
                transitionDuration: still ? 0 : 380,
                transitionTimingFunction: "ease-in-out",
              }}
            />
          );
        })}
      </View>
      <View style={styles.ends}>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          Two weeks ago
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          Last night
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { flexGrow: 1, justifyContent: "center", gap: 8, paddingTop: 44, paddingBottom: 14 },
  bars: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  line: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTopWidth: 2,
    borderColor: colors.face,
  },
  eight: {
    ...tight,
    position: "absolute",
    left: 0,
    bottom: 4,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 18,
    color: colors.paleSoft,
  },
  ends: { flexDirection: "row", justifyContent: "space-between" },
  end: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.paleSoft },
});
