import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BROKEN, type Broken, type BrokenId } from "./data";
import { Button } from "./parts";
import { Room } from "./room";
import { colors, fonts, tight } from "./theme";

type Props = {
  broken: Broken;
  fault: string;
  onBroken: (id: BrokenId, fault: string) => void;
  onNext: () => void;
};

export function Problem({ broken, fault, onBroken, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [panel, setPanel] = useState(212 + Math.max(insets.bottom, 14));
  const title = Math.min(width * 0.185, height * 0.1, 82);
  const words = insets.top + 12 + title * 1.9;
  const floor = Math.max(height - panel, words + 190);

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <View style={{ height: floor }}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          style={[
            styles.title,
            { paddingTop: insets.top + 12, fontSize: title, lineHeight: title * 0.95 },
          ]}
        >
          {"What is\nbroken?"}
        </Text>
        <Room
          picked={broken.id}
          width={width}
          height={floor}
          cord={words - title * 0.3}
          tall={floor - words - 16}
          onPick={(id) => onBroken(id, BROKEN.find((one) => one.id === id)?.faults[0] ?? "")}
        />
      </View>

      <View
        onLayout={(event) => setPanel(Math.round(event.nativeEvent.layout.height))}
        style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 14) }]}
      >
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.name}>
          {`The ${broken.name.toLowerCase()}`}
        </Text>
        <View role="radiogroup" aria-label="What is wrong" style={styles.faults}>
          {broken.faults.map((one) => {
            const on = one === fault;
            return (
              <Pressable
                key={one}
                role="radio"
                aria-checked={on}
                onPress={() => onBroken(broken.id, one)}
                style={[styles.fault, on && { backgroundColor: colors.white }]}
              >
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[styles.faultWord, on && { color: colors.ink }]}
                >
                  {one}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Button word="Who can come?" onPress={onNext} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.wall },
  title: {
    ...tight,
    paddingLeft: 20,
    fontFamily: fonts.head,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  panel: { paddingTop: 16, paddingHorizontal: 20, backgroundColor: colors.brown },
  name: { ...tight, fontFamily: fonts.head, fontSize: 34, lineHeight: 40, color: colors.white },
  faults: { flexDirection: "row", gap: 2, marginTop: 8, marginBottom: 14 },
  fault: {
    flexGrow: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.brownSoft,
  },
  faultWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 15,
    textAlign: "center",
    color: colors.white,
  },
});
