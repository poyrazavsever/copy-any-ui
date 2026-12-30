import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { YOU } from "./data";
import { Month } from "./month";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

export function Streak({ done, onLesson }: { done: boolean; onLesson: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const short = height < 640;
  const size = Math.min(width * 0.56, height * (short ? 0.19 : 0.26));

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + (short ? 6 : 12) }]}
    >
      <Text
        role="heading"
        aria-label={`${YOU.streak + Number(done)} days in a row`}
        maxFontSizeMultiplier={1}
        style={[styles.number, { fontSize: size, lineHeight: size * 1.06 }]}
      >
        {YOU.streak + Number(done)}
      </Text>
      <Text aria-hidden style={styles.unit}>
        days in a row
      </Text>
      <View style={styles.month}>
        <Month done={done} />
      </View>
      {done ? (
        <Text style={styles.more}>Today is in. See you tomorrow.</Text>
      ) : (
        <MainButton label="Finish today’s words" onPress={onLesson} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.paper },
  page: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 14 },
  number: {
    ...tight,
    marginLeft: -6,
    fontFamily: fonts.bold,
    letterSpacing: -10,
    color: colors.ink,
  },
  unit: { ...tight, fontFamily: fonts.medium, fontSize: 24, lineHeight: 30, color: colors.ink },
  month: { flexGrow: 1, justifyContent: "flex-end", paddingTop: 14, paddingBottom: 16 },
  more: {
    ...tight,
    minHeight: 56,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
  },
});
