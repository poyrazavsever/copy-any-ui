import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Plant, when } from "./data";
import { Potted, pottedHeight } from "./potted";
import { usePour } from "./pour";
import { colors, fonts, tight } from "./theme";

type Props = {
  plant: Plant;
  unit: number;
  /** The board runs on to the side of the phone: left when below 0, right when above. */
  edge: number;
  /** How damp the pot is when nobody touches it. */
  rest: number;
  thirsty: boolean;
  watered: boolean;
  onOpen: () => void;
  onFull: () => void;
  /** A line about what just happened, for the top of the page. */
  onSay: (line: string) => void;
};

/** One place on the sill, and its name on the front of the board. Tap to open, hold to water. */
export function Spot({ plant, unit, edge, rest, thirsty, watered, onOpen, onFull, onSay }: Props) {
  const { level, pouring, start, stop } = usePour(rest, onFull);
  const left = Math.round(rest * plant.every);
  const state = watered ? "Watered" : thirsty ? "Thirsty" : `Due ${when(left).replace("on ", "")}`;

  const hold = () => {
    if (thirsty) {
      onSay(`Keep holding, the ${plant.short} drinks ${plant.ml} ml.`);
      start();
    } else {
      onSay(
        watered
          ? `The ${plant.short} had its water today.`
          : `The ${plant.short} is still damp. Water it ${when(left)}.`,
      );
    }
  };
  const letGo = () => {
    if (!pouring) return;
    stop();
    onSay(`The ${plant.short} wants a little more.`);
  };

  return (
    <Pressable
      role="button"
      aria-label={`${plant.name}, ${state}`}
      accessibilityHint="Opens the plant. Press and hold to water it."
      accessibilityActions={thirsty ? [{ name: "water", label: "Water it" }] : []}
      onAccessibilityAction={(event) => event.nativeEvent.actionName === "water" && start()}
      delayLongPress={220}
      // A thumb that holds on may wander a little.
      pressRetentionOffset={60}
      onPress={onOpen}
      onLongPress={hold}
      onPressOut={letGo}
      style={styles.spot}
    >
      <View style={[styles.stand, { minHeight: pottedHeight(unit) }]}>
        <Potted plant={plant} unit={unit} level={level} pouring={pouring} />
      </View>
      <View
        style={[
          styles.board,
          edge < 0 && { marginLeft: edge, paddingLeft: -edge },
          edge > 0 && { marginRight: -edge, paddingRight: edge },
        ]}
      >
        <Text maxFontSizeMultiplier={1.15} style={styles.name}>
          {plant.name}
        </Text>
        <Text
          maxFontSizeMultiplier={1.15}
          style={[styles.state, (thirsty || watered) && styles.water]}
        >
          {state}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  spot: { flex: 1 },
  stand: { flex: 1, alignItems: "center", justifyContent: "flex-end", marginBottom: -8, zIndex: 1 },
  board: {
    alignItems: "center",
    gap: 1,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: colors.wall,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 15, lineHeight: 20, color: colors.ink },
  state: { ...tight, fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  water: { fontFamily: fonts.strong, color: colors.water },
});
