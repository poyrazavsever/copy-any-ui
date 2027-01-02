import { Delete } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SIDE } from "./data";
import { colors, fonts, tight } from "./theme";

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

type Props = { high: number; onLetter: (letter: string) => void; onErase: () => void };

/** The alphabet on the same seven columns as the grid: every key is wide enough for a thumb. */
export function Keys({ high, onLetter, onErase }: Props) {
  return (
    <View style={styles.keys}>
      {LETTERS.map((letter) => (
        <Key key={letter} label={letter} high={high} onPress={() => onLetter(letter)}>
          <Text maxFontSizeMultiplier={1} style={[styles.letter, { fontSize: high * 0.46 }]}>
            {letter}
          </Text>
        </Key>
      ))}
      <Key label="Delete" high={high} wide onPress={onErase}>
        <Delete size={high * 0.48} strokeWidth={1.8} color={colors.square} />
      </Key>
    </View>
  );
}

type KeyProps = {
  label: string;
  high: number;
  wide?: boolean;
  onPress: () => void;
  children: ReactNode;
};

function Key({ label, high, wide, onPress, children }: KeyProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.key,
        { height: high, width: `${(wide ? 200 : 100) / SIDE}%` },
        pressed && { backgroundColor: colors.persimmon },
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: "row", flexWrap: "wrap" },
  key: { alignItems: "center", justifyContent: "center", borderRadius: 2 },
  letter: { ...tight, fontFamily: fonts.sans, color: colors.square },
});
