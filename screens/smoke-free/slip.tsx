import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Slip, WHYS } from "./data";
import { Link } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { day: number; slips: Slip[]; onSlip: (why: string) => void };

/** A slip is a note, not a reset: the days go on. */
export function SlipNote({ day, slips, onSlip }: Props) {
  const [asking, setAsking] = useState(false);
  const [noted, setNoted] = useState(false);

  return (
    <View style={styles.box}>
      <Text aria-live="polite" role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {noted
          ? `Noted. You are still on day ${day}.`
          : asking
            ? "What was going on?"
            : "Had one? It happens."}
      </Text>
      {asking ? (
        <View style={styles.whys}>
          {WHYS.map((why) => (
            <Pressable
              key={why}
              role="button"
              onPress={() => {
                onSlip(why);
                setAsking(false);
                setNoted(true);
              }}
              style={({ pressed }) => [styles.why, pressed && { backgroundColor: colors.white }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.whyText}>
                {why.charAt(0).toUpperCase() + why.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <>
          <Text style={styles.text}>
            {noted
              ? "Writing it down shows you what to look out for."
              : "Write it down and go on. Your days stay yours."}
          </Text>
          <Link
            text={noted ? "Write down another" : "Write it down"}
            onPress={() => {
              setAsking(true);
              setNoted(false);
            }}
          />
        </>
      )}
      {slips.map((slip, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: slips are only ever added at the end
        <Text key={index} style={styles.slip}>
          Day {slip.day}, {slip.why}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: colors.sky,
  },
  title: { ...tight, fontFamily: fonts.light, fontSize: 27, lineHeight: 35, color: colors.ink },
  text: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.ink,
  },
  whys: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14, marginBottom: 10 },
  why: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  whyText: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  slip: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
});
