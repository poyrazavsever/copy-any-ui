import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Team } from "./data";
import { Button, Close } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { team: Team; round: number; onReady: () => void; onClose: () => void };

/** The whole screen in the next team's colour. The time does not start before they say so. */
export function Hand({ team, round, onReady, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const size = Math.min(width * 0.2, 92);
  return (
    <View
      style={[
        styles.page,
        {
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 16),
          backgroundColor: team.color,
        },
      ]}
    >
      <View style={styles.close}>
        <Close label="Stop the game" onPress={onClose} />
      </View>
      <View style={styles.middle}>
        <Text maxFontSizeMultiplier={1.2} style={styles.line}>
          Round {round}. Give the phone to
        </Text>
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          style={[styles.name, { fontSize: size, lineHeight: size * 0.98 }]}
        >
          {team.name}
        </Text>
      </View>
      <Button word="We have it" onPress={onReady} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 20 },
  close: { marginLeft: -10 },
  middle: { flex: 1, justifyContent: "center", gap: 10 },
  line: { ...tight, fontFamily: fonts.strong, fontSize: 21, lineHeight: 28, color: colors.navy },
  name: { ...tight, fontFamily: fonts.fat, letterSpacing: -2.5, color: colors.navy },
});
