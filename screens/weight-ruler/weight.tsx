import { Minus, Plus } from "lucide-react-native";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { indexOf, marksIn, valueAt, WEIGHT, type WeightUnit } from "./data";
import { Nudge, Step, UnitSwitch } from "./parts";
import { Ruler } from "./ruler";
import { colors, fonts, tight } from "./theme";

type Props = {
  kg: number;
  unit: WeightUnit;
  onUnit: (unit: WeightUnit) => void;
  onChange: (kg: number) => void;
  onNext: () => void;
  onBack: () => void;
};

export function WeightPage({ kg, unit, onUnit, onChange, onNext, onBack }: Props) {
  const { width, height } = useWindowDimensions();
  const scale = WEIGHT[unit];
  const index = indexOf(scale, kg);
  const size = Math.min(width * 0.26, height * 0.17, 116);
  const change = (next: number) =>
    onChange(scale.to(valueAt(scale, Math.min(marksIn(scale), Math.max(0, next)))));

  return (
    <Step
      step={2}
      title="And your weight?"
      help="A rough number is fine."
      action="Next"
      onAction={onNext}
      onBack={onBack}
    >
      <View style={styles.switch}>
        <UnitSwitch
          units={[
            { id: "kg", name: "Kilograms" },
            { id: "lb", name: "Pounds" },
          ]}
          unit={unit}
          onUnit={onUnit}
        />
      </View>
      <View style={styles.middle}>
        <Nudge label="Lighter" Icon={Minus} onPress={() => change(index - 1)} />
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.number, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {scale.show(valueAt(scale, index))}
        </Text>
        <Nudge label="Heavier" Icon={Plus} onPress={() => change(index + 1)} />
      </View>
      <Ruler
        key={unit}
        tall={false}
        scale={scale}
        width={width}
        height={Math.min(190, Math.max(120, height * 0.22))}
        index={index}
        label="Weight"
        onIndex={change}
      />
    </Step>
  );
}

const styles = StyleSheet.create({
  switch: { paddingTop: 18, paddingHorizontal: 24 },
  middle: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 24,
  },
  number: {
    ...tight,
    fontFamily: fonts.display,
    fontVariant: ["tabular-nums"],
    letterSpacing: -5,
    color: colors.text,
  },
});
