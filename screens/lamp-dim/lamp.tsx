import { LayoutGrid, Power } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AFTER, type Lamp, shownLevel } from "./data";
import { Dimmer } from "./dimmer";
import { colors, fonts, tight } from "./theme";

type Props = {
  lamp: Lamp;
  after: number;
  onLevel: (level: number) => void;
  onPower: () => void;
  onAfter: (minutes: number) => void;
  onRooms: () => void;
};

export function LampPage({ lamp, after, onLevel, onPower, onAfter, onRooms }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [stage, setStage] = useState(0);
  const small = height < 640;
  const level = shownLevel(lamp);

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={{ flexGrow: 1 }}
      style={{ backgroundColor: colors.table }}
    >
      <View style={styles.stage} onLayout={(event) => setStage(event.nativeEvent.layout.height)}>
        {stage > 0 && (
          <View style={StyleSheet.absoluteFill}>
            <Dimmer
              key={lamp.id}
              name={lamp.name}
              kind={lamp.kind}
              level={level}
              width={width}
              height={stage}
              top={insets.top + 92}
              onLevel={onLevel}
            />
          </View>
        )}
        <Pressable
          role="button"
          aria-label="All lamps"
          onPress={onRooms}
          style={({ pressed }) => [
            styles.all,
            { top: insets.top + 12 },
            pressed && { opacity: 0.7 },
          ]}
        >
          <LayoutGrid size={22} strokeWidth={1.8} color={colors.words} />
        </Pressable>
      </View>

      <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
        <View style={styles.row}>
          <View style={styles.reading}>
            <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.name}>
              {lamp.name}
            </Text>
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.level, small && { fontSize: 60, lineHeight: 68 }]}
            >
              {level > 0 ? `${level}%` : "Off"}
            </Text>
          </View>
          <Pressable
            role="switch"
            aria-checked={lamp.on}
            aria-label={`${lamp.name} lamp`}
            onPress={onPower}
            style={({ pressed }) => [
              styles.power,
              lamp.on && { backgroundColor: colors.candle },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Power size={30} strokeWidth={2.2} color={lamp.on ? colors.onCandle : colors.words} />
          </Pressable>
        </View>
        <Text maxFontSizeMultiplier={1.4} style={styles.help}>
          Switch off by itself
        </Text>
        <View role="radiogroup" aria-label="Switch off by itself" style={styles.times}>
          {AFTER.map((minutes) => {
            const chosen = minutes === after;
            const words = minutes === 0 ? "Never" : minutes === 60 ? "1 hour" : `${minutes} min`;
            return (
              <Pressable
                key={minutes}
                role="radio"
                aria-checked={chosen}
                aria-label={words}
                onPress={() => onAfter(minutes)}
                style={({ pressed }) => [
                  styles.time,
                  chosen && { borderColor: colors.candle },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.timeWord, chosen && { color: colors.candle }]}
                >
                  {words}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stage: { flexGrow: 1, minHeight: 280 },
  all: {
    position: "absolute",
    right: 12,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.table,
  },
  panel: { paddingTop: 22, paddingHorizontal: 24 },
  row: { flexDirection: "row", alignItems: "center", gap: 16 },
  reading: { flex: 1 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 22, lineHeight: 28, color: colors.words },
  level: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 76,
    lineHeight: 84,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.words,
  },
  power: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.button,
    borderRadius: 38,
  },
  help: { ...tight, marginTop: 14, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  times: { flexDirection: "row", marginTop: 4 },
  time: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    borderBottomWidth: 2,
    borderColor: colors.tableLine,
  },
  timeWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.words },
});
