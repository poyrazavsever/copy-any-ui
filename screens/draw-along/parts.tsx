import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import type { Page } from "./index";
import { colors, fonts, PEN, tight } from "./theme";

const TABS: { page: Page; word: string }[] = [
  { page: "lesson", word: "Lesson" },
  { page: "shapes", word: "Shapes" },
  { page: "book", word: "Book" },
];

/** Three words along the bottom; the open one is underlined by hand. */
export function Tabs({ page, onOpen }: { page: Page; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: insets.bottom }]}>
      {TABS.map((tab) => {
        const on = tab.page === page;
        return (
          <Pressable
            key={tab.page}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(tab.page)}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <Text maxFontSizeMultiplier={1.3} style={[styles.word, on && { color: colors.ink }]}>
              {tab.word}
            </Text>
            <Svg width={52} height={8} viewBox="0 0 52 8">
              {on && <Path d="M3 5C14 2 28 3 49 4" {...pen(2.5, colors.line)} />}
            </Svg>
          </Pressable>
        );
      })}
    </View>
  );
}

const pen = (strokeWidth: number, stroke: string) =>
  ({ fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

/** Lines on the 300 wide paper, painted the way the pen leaves them. */
export function Ink({ lines, color = colors.line, wide = PEN }: InkProps) {
  // biome-ignore lint/suspicious/noArrayIndexKey: lines are only added and taken away at the end
  return lines.map((d, i) => <Path key={i} d={d} {...pen(wide, color)} />);
}
type InkProps = { lines: string[]; color?: string; wide?: number };

/** What to do now, always on one line: a second line would move the paper under your finger. */
export function Say({ children }: { children: string }) {
  const { width } = useWindowDimensions();
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.7}
      maxFontSizeMultiplier={1.2}
      style={[styles.say, { fontSize: Math.min(21, width * 0.053) }]}
    >
      {children}
    </Text>
  );
}

type Choice<Id extends string> = { id: Id; name: string; lines: string[] };
type HeaderProps<Id extends string> = {
  choices: Choice<Id>[];
  chosen: Id;
  onChoose: (id: Id) => void;
};

/** What you are drawing, with the three things you can draw beside it. */
export function Header<Id extends string>({ choices, chosen, onChoose }: HeaderProps<Id>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <Text role="heading" numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.title}>
        {choices.find((choice) => choice.id === chosen)?.name}
      </Text>
      <View role="radiogroup" aria-label="What to draw" style={styles.choices}>
        {choices.map(({ id, name, lines }) => (
          <Pressable
            key={id}
            role="radio"
            aria-checked={id === chosen}
            aria-label={name}
            onPress={() => onChoose(id)}
            style={({ pressed }) => [
              styles.choice,
              id === chosen && { backgroundColor: colors.ground },
              pressed && styles.pressed,
            ]}
          >
            <Svg width={32} height={32} viewBox="0 0 300 300">
              <Ink lines={lines} wide={17} color={id === chosen ? colors.line : "#8E84BE"} />
            </Svg>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type ButtonProps = {
  word: string;
  /** With an icon the word is only read out. */
  icon?: ReactNode;
  quiet?: boolean;
  off?: boolean;
  onPress: () => void;
};

export function Button({ word, icon, quiet, off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={word}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        icon ? styles.square : styles.grow,
        quiet ? styles.quiet : styles.full,
        pressed && styles.pressed,
        off && { opacity: 0.4 },
      ]}
    >
      {icon ?? (
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[styles.buttonWord, quiet && { color: colors.ink }]}
        >
          {word}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  say: { ...tight, fontFamily: fonts.body, lineHeight: 27, color: colors.ink },
  tabs: { flexDirection: "row", paddingHorizontal: 12 },
  tab: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: colors.soft },
  header: { flexDirection: "row", alignItems: "center", paddingLeft: 24, paddingRight: 16 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.light,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1,
    color: colors.ink,
  },
  choices: { flexDirection: "row", gap: 2 },
  choice: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  button: {
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 27,
  },
  grow: { flex: 1 },
  square: { width: 54, paddingHorizontal: 0 },
  full: { backgroundColor: colors.ink },
  quiet: { backgroundColor: colors.paper, borderWidth: 1.5, borderColor: colors.edge },
  buttonWord: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.onInk,
  },
  pressed: { opacity: 0.6 },
});
