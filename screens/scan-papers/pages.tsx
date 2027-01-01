import { ArrowLeft, ArrowRight, Palette, Plus, RotateCw, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./data";
import { Large, shape } from "./large";
import { Button } from "./parts";
import { Sheet } from "./sheet";
import { colors, fonts, tight } from "./theme";

type Props = {
  pages: Page[];
  openId: number;
  onOpen: (id: number) => void;
  onChange: (pages: Page[]) => void;
  onAdd: () => void;
  onDone: () => void;
};

/** One page large on the desk, all of them in a row below, and what can be done to the large one. */
export function PagesPage({ pages, openId, onOpen, onChange, onAdd, onDone }: Props) {
  const insets = useSafeAreaInsets();
  /** The pages as they were before something was thrown away. */
  const [before, setBefore] = useState<Page[] | null>(null);
  const at = Math.max(
    0,
    pages.findIndex((one) => one.id === openId),
  );
  const open = pages[at];

  const change = (next: Partial<Page>) =>
    open && onChange(pages.map((one) => (one.id === open.id ? { ...one, ...next } : one)));
  const move = (by: number) => {
    if (!open) return;
    const rest = pages.filter((one) => one.id !== open.id);
    onChange([...rest.slice(0, at + by), open, ...rest.slice(at + by)]);
  };
  const remove = () => {
    if (!open) return;
    setBefore(pages);
    const rest = pages.filter((one) => one.id !== open.id);
    onChange(rest);
    onOpen((rest[at] ?? rest[at - 1])?.id ?? 0);
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + 10 }]}>
      <View style={styles.head}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
          {open ? `Page ${at + 1} of ${pages.length}` : "No pages"}
        </Text>
        {before && (
          <Pressable
            role="button"
            onPress={() => {
              onChange(before);
              setBefore(null);
            }}
            style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.undoWord}>
              Undo delete
            </Text>
          </Pressable>
        )}
      </View>
      {open ? <Large key={open.id} page={open} /> : <View style={{ flex: 1 }} />}
      <View style={styles.tools}>
        <Tool
          word="Turn"
          icon={RotateCw}
          off={!open}
          onPress={() => change({ turn: (open?.turn ?? 0) + 1 })}
        />
        <Tool
          word={open?.grey ? "Colour" : "Grey"}
          icon={Palette}
          off={!open}
          onPress={() => change({ grey: !open?.grey })}
        />
        <Tool word="Earlier" icon={ArrowLeft} off={at === 0} onPress={() => move(-1)} />
        <Tool word="Later" icon={ArrowRight} off={at >= pages.length - 1} onPress={() => move(1)} />
        <Tool word="Delete" icon={Trash2} off={!open} onPress={remove} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.row}
        contentContainerStyle={styles.thumbs}
      >
        {pages.map((one, index) => (
          <Animated.View
            key={one.id}
            layout={LinearTransition.springify()
              .damping(24)
              .stiffness(220)
              .reduceMotion(ReduceMotion.System)}
          >
            <Pressable
              role="button"
              aria-label={`Page ${index + 1}${one.id === open?.id ? ", shown large" : ""}`}
              onPress={() => onOpen(one.id)}
              style={[styles.thumb, one.id === open?.id && { borderColor: colors.green }]}
            >
              <View
                style={{
                  transform: [{ rotate: `${one.turn * 90}deg` }, { scale: one.turn % 2 ? 0.7 : 1 }],
                }}
              >
                <Sheet kind={one.kind} grey={one.grey} crop={one.crop} width={thumbWidth(one)} />
              </View>
            </Pressable>
          </Animated.View>
        ))}
        <Pressable
          role="button"
          aria-label="Scan another page"
          onPress={onAdd}
          style={({ pressed }) => [styles.thumb, styles.add, pressed && { opacity: 0.6 }]}
        >
          <Plus size={24} strokeWidth={2} color={colors.green} />
        </Pressable>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Button word="Name and send" off={!open} onPress={onDone} />
      </View>
    </View>
  );
}

const thumbWidth = (page: Page) => Math.min(48, 66 / shape(page));

type ToolProps = { word: string; icon: typeof Plus; off: boolean; onPress: () => void };

function Tool({ word, icon: Icon, off, onPress }: ToolProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, (off || pressed) && { opacity: 0.45 }]}
    >
      <Icon size={22} strokeWidth={1.9} color={colors.ink} />
      <Text maxFontSizeMultiplier={1.1} style={styles.toolWord}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.desk },
  head: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 24,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  undo: { minHeight: 48, justifyContent: "center" },
  undoWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.green },
  tools: { flexDirection: "row", paddingHorizontal: 14, paddingTop: 6 },
  tool: { flex: 1, minHeight: 58, alignItems: "center", justifyContent: "center", gap: 4 },
  toolWord: { ...tight, fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  row: { flexGrow: 0 },
  thumbs: { gap: 8, paddingHorizontal: 20, paddingVertical: 8 },
  thumb: {
    width: 62,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "transparent",
    borderRadius: 6,
  },
  add: { backgroundColor: colors.paper },
  foot: { flexDirection: "row", paddingTop: 6, paddingHorizontal: 20 },
});
