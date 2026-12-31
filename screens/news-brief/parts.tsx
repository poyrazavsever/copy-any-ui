import { Bookmark } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

type HeadProps = { page: "today" | "saved"; onPage: (page: "today" | "saved") => void };

/** The two lists stand side by side as headings. The one you are in is ink, the other waits. */
export function Heads({ page, onPage }: HeadProps) {
  return (
    <View role="tablist" style={styles.heads}>
      {(["today", "saved"] as const).map((one) => (
        <Pressable
          key={one}
          role="tab"
          aria-selected={one === page}
          onPress={() => onPage(one)}
          style={styles.head}
        >
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.headWord, one !== page && { color: colors.faint }]}
          >
            {one === "today" ? "Today" : "Saved"}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

type SaveProps = { saved: boolean; title: string; onPress: () => void };

export function SaveButton({ saved, title, onPress }: SaveProps) {
  return (
    <Pressable
      role="switch"
      aria-checked={saved}
      aria-label={`Save ${title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.save, pressed && { opacity: 0.5 }]}
    >
      <Bookmark
        size={24}
        strokeWidth={1.9}
        color={saved ? colors.blue : colors.ink}
        fill={saved ? colors.blue : "none"}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heads: { flexDirection: "row", gap: 22, paddingHorizontal: 20 },
  head: { minHeight: 56, justifyContent: "center" },
  headWord: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  save: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
});
