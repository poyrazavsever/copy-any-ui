import { ArrowLeft, House, Pause, Play } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { minutes, PLAN, ROBOT } from "./data";
import { Floor } from "./floor";
import { Button, headline } from "./parts";
import type { Run } from "./run";
import { colors, fonts, tight } from "./theme";

export function PlanPage({ run, onBack }: { run: Run; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { stage, area } = run;
  const room = height - insets.top - Math.max(insets.bottom, 12) - 282;
  const wide = Math.max(
    Math.min(width - 40, 280),
    Math.min(width - 40, (room * PLAN.width) / PLAN.height, 480),
  );

  const facts =
    stage === "done"
      ? `${area} m² in ${minutes(area)} min. ${run.battery}% battery left.`
      : stage === "ready"
        ? area > 0
          ? `${area} m², about ${minutes(area)} min`
          : `Tap where ${ROBOT.name} should go`
        : `${run.cleaned} of ${area} m², ${run.minutesLeft} min left`;

  return (
    <View style={styles.page}>
      <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
        <Pressable
          role="button"
          aria-label="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={24} color={colors.ink} />
        </Pressable>
      </View>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        <View style={styles.words}>
          <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
            {headline(run)}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.facts}>
            {facts}
          </Text>
        </View>
        <View style={styles.plan}>
          <Floor run={run} width={wide} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        {stage === "ready" && (
          <Button
            label="Start cleaning"
            icon={area > 0 && <Play size={20} color={colors.onGrass} fill={colors.onGrass} />}
            disabled={area === 0}
            onPress={run.start}
          />
        )}
        {stage === "cleaning" && (
          <Button
            quiet
            label="Pause"
            icon={<Pause size={20} color={colors.ink} fill={colors.ink} />}
            onPress={run.pause}
          />
        )}
        {stage === "paused" && (
          <>
            <Button
              quiet
              label="Go home"
              icon={<House size={20} color={colors.ink} />}
              onPress={run.finish}
            />
            <Button
              label="Go on"
              icon={<Play size={20} color={colors.onGrass} fill={colors.onGrass} />}
              onPress={run.start}
            />
          </>
        )}
        {stage === "done" && <Button label="Done" onPress={run.finish} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { paddingHorizontal: 10 },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  content: { flexGrow: 1, paddingHorizontal: 20 },
  words: { gap: 4, paddingTop: 6 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.9,
    color: colors.ink,
  },
  facts: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  plan: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 18 },
  foot: { flexDirection: "row", gap: 10, paddingTop: 8, paddingHorizontal: 20 },
});
