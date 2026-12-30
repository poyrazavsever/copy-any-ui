import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { HEIGHT, type HeightUnit, indexOf, marksIn, valueAt } from "./data";
import { Nudge, Step, UnitSwitch } from "./parts";
import { Ruler } from "./ruler";
import { colors, fonts, tight } from "./theme";

type Props = {
  cm: number;
  unit: HeightUnit;
  onUnit: (unit: HeightUnit) => void;
  onChange: (cm: number) => void;
  onNext: () => void;
};

export function HeightPage({ cm, unit, onUnit, onChange, onNext }: Props) {
  const { width } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const scale = HEIGHT[unit];
  const index = indexOf(scale, cm);
  // Feet and inches need more room than three digits.
  const size = Math.min(width * (unit === "ft" ? 0.17 : 0.225), 98);
  const change = (next: number) =>
    onChange(scale.to(valueAt(scale, Math.min(marksIn(scale), Math.max(0, next)))));

  return (
    <Step
      step={1}
      title="How tall are you?"
      help="Slide the ruler, or tap a mark."
      action="Next"
      onAction={onNext}
    >
      <View style={styles.body}>
        <View style={styles.side}>
          <UnitSwitch
            units={[
              { id: "cm", name: "Centimetres" },
              { id: "ft", name: "Feet" },
            ]}
            unit={unit}
            onUnit={onUnit}
          />
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.number, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {scale.show(valueAt(scale, index))}
          </Text>
          <View style={styles.nudges}>
            <Nudge label="Shorter" Icon={Minus} onPress={() => change(index - 1)} />
            <Nudge label="Taller" Icon={Plus} onPress={() => change(index + 1)} />
          </View>
        </View>
        <View
          style={[styles.panel, { width: width * 0.36 }]}
          onLayout={(event) => setTall(event.nativeEvent.layout.height)}
        >
          {tall > 0 && (
            <Ruler
              key={unit}
              tall
              scale={scale}
              width={width * 0.36}
              height={tall}
              index={index}
              label="Height"
              onIndex={change}
            />
          )}
        </View>
      </View>
    </Step>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, flexDirection: "row", minHeight: 260, paddingTop: 20 },
  // Equal weight above and below keeps the number level with the line on the ruler.
  side: { flex: 1, justifyContent: "center", gap: 22, paddingLeft: 24 },
  number: {
    ...tight,
    fontFamily: fonts.display,
    fontVariant: ["tabular-nums"],
    letterSpacing: -4,
    color: colors.text,
  },
  nudges: { flexDirection: "row", gap: 8 },
  panel: {
    overflow: "hidden",
    backgroundColor: colors.violet,
    borderTopLeftRadius: 28,
    borderBottomLeftRadius: 28,
  },
});
