import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Lamp, type LampId, shownLevel } from "./data";
import { colors, fonts, tight } from "./theme";
import { TableEdge, useLight, Wall } from "./wall";

type Props = {
  lamps: Lamp[];
  onOpen: (id: LampId) => void;
  onSwitch: (id: LampId, on: boolean) => void;
  onAll: (on: boolean) => void;
};

/** Every lamp on its own piece of wall. Tap a wall to dim that lamp, or just use its switch. */
export function Rooms({ lamps, onOpen, onSwitch, onAll }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const lit = lamps.filter((lamp) => lamp.on).length;
  const title = lit === 0 ? "All lamps are off" : `${lit} ${lit === 1 ? "lamp" : "lamps"} on`;
  const tile = { width: (width - 3) / 2, height: Math.max(196, (tall - 3) / 2) };

  return (
    <View style={styles.page}>
      <View style={[styles.top, { paddingTop: insets.top + 18 }]}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.2}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.title}
        >
          {title}
        </Text>
      </View>
      <ScrollView
        alwaysBounceVertical={false}
        onLayout={(event) => setTall(event.nativeEvent.layout.height)}
        contentContainerStyle={styles.tiles}
      >
        {tall > 0 &&
          lamps.map((lamp) => (
            <Tile
              key={lamp.id}
              lamp={lamp}
              {...tile}
              onOpen={() => onOpen(lamp.id)}
              onSwitch={() => onSwitch(lamp.id, !lamp.on)}
            />
          ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Pressable
          role="button"
          onPress={() => onAll(lit === 0)}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
        >
          <Text maxFontSizeMultiplier={1.3} style={styles.buttonWord}>
            {lit === 0 ? "Turn all on" : "Turn all off"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

type TileProps = {
  lamp: Lamp;
  width: number;
  height: number;
  onOpen: () => void;
  onSwitch: () => void;
};

function Tile({ lamp, width, height, onOpen, onSwitch }: TileProps) {
  const light = useLight(shownLevel(lamp));
  const on = useLight(lamp.on ? 1 : 0);
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [colors.tableLine, colors.candle]),
  }));
  const knob = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [colors.muted, colors.onCandle]),
    transform: [{ translateX: on.get() * 18 }],
  }));
  const level = lamp.on ? `${lamp.level}%` : "Off";

  return (
    <View style={{ width, height }}>
      <Pressable
        role="button"
        aria-label={`Dim ${lamp.name}, now ${level}`}
        onPress={onOpen}
        style={({ pressed }) => pressed && { opacity: 0.85 }}
      >
        <Wall kind={lamp.kind} width={width} height={height - 75} light={light} />
        <TableEdge light={light} />
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={styles.name}>
            {lamp.name}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.level}>
            {level}
          </Text>
        </View>
      </Pressable>
      <Pressable
        role="switch"
        aria-checked={lamp.on}
        aria-label={`${lamp.name} lamp`}
        onPress={onSwitch}
        style={styles.switch}
      >
        <Animated.View style={[styles.track, track]}>
          <Animated.View style={[styles.knob, knob]} />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.table },
  top: { paddingHorizontal: 20, paddingBottom: 20 },
  title: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -1.2,
    color: colors.words,
  },
  tiles: { flexGrow: 1, flexDirection: "row", flexWrap: "wrap", gap: 3 },
  words: { height: 72, justifyContent: "center", gap: 2, paddingLeft: 16, paddingRight: 64 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 23, color: colors.words },
  level: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  switch: {
    position: "absolute",
    right: 4,
    bottom: 12,
    width: 60,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  track: { width: 46, height: 28, padding: 4, borderRadius: 14 },
  knob: { width: 20, height: 20, borderRadius: 10 },
  foot: { paddingTop: 12, paddingHorizontal: 20 },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.button,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.words },
});
