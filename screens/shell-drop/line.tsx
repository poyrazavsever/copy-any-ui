import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DROP, type Shell } from "./data";
import { Queue } from "./queue";
import { colors, fonts, tight } from "./theme";
import type { Phase } from "./use-line";
import { Yours } from "./yours";

type Props = {
  phase: Phase;
  ahead: number;
  held: number;
  shell: Shell;
  size: string;
  onBuy: () => void;
  onAgain: () => void;
  onBack: () => void;
};

/** Your place, moving forward by itself. When nobody is left ahead, the red page comes up. */
export function Line({ phase, ahead, held, shell, size, onBuy, onAgain, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const number = Math.min(width * 0.78, height * 0.36);
  const waiting = phase === "waiting" || phase === "out";

  return (
    <View style={styles.page}>
      <ScrollView
        aria-hidden={!waiting}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 54, paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <View aria-live="polite" aria-label={`${ahead} people ahead of you`} role="status">
          <Text
            allowFontScaling={false}
            style={[styles.number, { fontSize: number, lineHeight: number * 0.98 }]}
          >
            {ahead}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.ahead}>
            {ahead === 1 ? "person ahead of you" : "people ahead of you"}
          </Text>
        </View>

        <View style={styles.queue}>
          <Queue ahead={ahead} start={DROP.ahead[0]} height={Math.min(height * 0.19, 170)} />
        </View>

        <Text maxFontSizeMultiplier={1.4} style={styles.note}>
          {`${DROP.word} shell, ${shell.name.toLowerCase()}, size ${size}. When it is your turn, we hold it for five minutes.`}
        </Text>
      </ScrollView>

      {!waiting && (
        <Yours
          phase={phase}
          held={held}
          shell={shell}
          size={size}
          onBuy={onBuy}
          onAgain={onAgain}
          onBack={onBack}
        />
      )}

      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, { top: insets.top + 2 }, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={26} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  back: {
    position: "absolute",
    left: 8,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  number: { ...tight, fontFamily: fonts.display, letterSpacing: -6, color: colors.white },
  ahead: { ...tight, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: colors.white },
  queue: { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.muted },
});
