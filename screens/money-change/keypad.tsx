import { Delete } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { fonts, tight } from "./theme";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"] as const;
export type Key = (typeof KEYS)[number] | "clear";

/** The next text after a key. `fresh` means the number was not typed yet: a digit starts over. */
export function press(text: string, key: Key, fresh: boolean) {
  if (key === "clear") return "0";
  if (key === "back") return fresh || text.length < 2 ? "0" : text.slice(0, -1);
  const now = fresh ? "0" : text;
  if (key === ".") return now.includes(".") ? now : `${now}.`;
  const [whole, rest] = now.split(".");
  if (rest !== undefined) return rest.length < 2 ? now + key : now;
  if (whole.length >= 7) return now;
  return now === "0" ? key : now + key;
}

type KeypadProps = { ink: string; height: number; onKey: (key: Key) => void };

/** Large figures straight on the ground. Hold the delete key to clear everything. */
export function Keypad({ ink, height, onKey }: KeypadProps) {
  return (
    <View style={styles.pad}>
      {KEYS.map((key) => (
        <Pressable
          key={key}
          role="button"
          aria-label={key === "back" ? "Delete, hold to clear" : key === "." ? "Point" : key}
          onPress={() => onKey(key)}
          onLongPress={key === "back" ? () => onKey("clear") : undefined}
          style={({ pressed }) => [styles.key, { height }, pressed && styles.pressed]}
        >
          {key === "back" ? (
            <Delete size={28} color={ink} strokeWidth={2.2} />
          ) : (
            <Text maxFontSizeMultiplier={1.2} style={[styles.figure, { color: ink }]}>
              {key}
            </Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { flexDirection: "row", flexWrap: "wrap" },
  key: { width: "33.33%", alignItems: "center", justifyContent: "center" },
  pressed: { backgroundColor: "rgba(255, 255, 255, 0.22)" },
  figure: { ...tight, fontFamily: fonts.bold, fontSize: 30 },
});
