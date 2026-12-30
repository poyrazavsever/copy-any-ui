import { ChevronRight, Pause, Play } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PLAN, POWERS, type Power, ROBOT } from "./data";
import { Button, headline } from "./parts";
import { Pebble } from "./pebble";
import type { Run } from "./run";
import { colors, fonts, tight } from "./theme";

type Props = {
  run: Run;
  power: Power;
  onPower: (power: Power) => void;
  onPlan: () => void;
  onStart: () => void;
};

export function RobotPage({ run, power, onPower, onPlan, onStart }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.74, height * 0.36);
  const { stage } = run;
  const busy = stage === "cleaning" || stage === "paused";
  const rooms = PLAN.rooms.filter((room) => run.picked.includes(room.id)).map((room) => room.name);
  const facts = busy
    ? `${run.cleaned} of ${run.area} m², ${run.minutesLeft} min left`
    : `${run.battery}% battery`;

  return (
    <View style={styles.page}>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        <View style={[styles.stage, { paddingTop: insets.top + height * 0.05 }]}>
          {/* The clean strip it leaves behind, exactly as wide as the robot. */}
          <View style={[styles.strip, { width: size * 0.92, bottom: size / 2 }]} />
          <Pebble size={size} working={stage === "cleaning"} />
        </View>
        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {stage === "ready" ? `${ROBOT.name} is ready` : headline(run)}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.facts}>
            {facts}
          </Text>
        </View>
        <View>
          <Pressable
            role="button"
            aria-label={`Rooms: ${rooms.join(", ") || "none picked"}`}
            onPress={onPlan}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.label}>
              Rooms
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.value}>
              {rooms.length > 3 ? `${rooms.length} rooms` : rooms.join(", ") || "None picked"}
            </Text>
            <ChevronRight size={20} color={colors.muted} />
          </Pressable>
          <View style={styles.row}>
            <Text maxFontSizeMultiplier={1.3} style={styles.label}>
              Power
            </Text>
            <View role="radiogroup" aria-label="Power" style={styles.powers}>
              {POWERS.map((name) => {
                const chosen = name === power;
                return (
                  <Pressable
                    key={name}
                    role="radio"
                    aria-checked={chosen}
                    aria-label={name}
                    onPress={() => onPower(name)}
                    style={[styles.power, chosen && { backgroundColor: colors.floor }]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.15}
                      style={[styles.powerWord, chosen && { color: colors.ink }]}
                    >
                      {name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        {stage === "cleaning" ? (
          <Button
            quiet
            label="Pause"
            icon={<Pause size={20} color={colors.ink} fill={colors.ink} />}
            onPress={run.pause}
          />
        ) : stage === "done" ? (
          <Button label="Done" onPress={run.finish} />
        ) : (
          <Button
            label={stage === "paused" ? "Go on cleaning" : "Start cleaning"}
            icon={
              rooms.length > 0 && <Play size={20} color={colors.onGrass} fill={colors.onGrass} />
            }
            disabled={rooms.length === 0}
            onPress={onStart}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "space-between", gap: 20, paddingBottom: 8 },
  stage: { alignItems: "center" },
  strip: { position: "absolute", top: 0, backgroundColor: colors.cleaned },
  words: { gap: 6, paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  facts: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  row: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 24,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  label: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.ink },
  value: {
    ...tight,
    flex: 1,
    textAlign: "right",
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 22,
    color: colors.muted,
  },
  powers: { flex: 1, flexDirection: "row", justifyContent: "flex-end" },
  power: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12, borderRadius: 10 },
  powerWord: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.muted },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 20 },
});
