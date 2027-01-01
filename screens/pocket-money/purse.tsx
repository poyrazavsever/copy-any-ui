import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { add, type Entry, euros, type Piece } from "./data";
import { Entries } from "./entries";
import { Lying } from "./lying";
import { layOut } from "./pile";
import { colors, fonts, tight } from "./theme";

const HEIGHT = 312;

type Props = {
  purse: Piece[];
  fresh: number[];
  entries: Entry[];
  onSeen: () => void;
  onTakeOut: (gone: Piece[]) => void;
};

/** The real coins in a purse. Tap some, take them out, and the rest settles. */
export function Purse({ purse, fresh, entries, onSeen, onTakeOut }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [picked, setPicked] = useState<number[]>([]);
  const [leaving, setLeaving] = useState(false);
  const wide = Math.min(width - 24, 400);
  const spots = layOut(purse, wide / 2, HEIGHT - 42, wide * 0.76);
  const chosen = purse.filter((one) => picked.includes(one.id));

  // Money that has dropped in lies still the next time you look.
  useEffect(() => {
    if (fresh.length === 0) return;
    const timer = setTimeout(onSeen, 1600);
    return () => clearTimeout(timer);
  }, [fresh, onSeen]);

  // The money is gone from the purse once it has flown out of it.
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      onTakeOut(chosen);
      setPicked([]);
      setLeaving(false);
    }, 440);
    return () => clearTimeout(timer);
  });

  const toggle = (id: number) => {
    if (leaving) return;
    setPicked(picked.includes(id) ? picked.filter((one) => one !== id) : [...picked, id]);
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Text aria-live="polite" role="heading" maxFontSizeMultiplier={1} style={styles.sum}>
          {euros(add(purse))}
        </Text>
        <View style={[styles.purse, { width: wide }]}>
          <Pouch />
          {spots.map(({ piece, ...spot }, index) => (
            <Lying
              key={piece.id}
              spot={{ piece, ...spot }}
              order={index}
              picked={picked.includes(piece.id)}
              fresh={fresh.includes(piece.id)}
              leaving={leaving && picked.includes(piece.id)}
              onPress={() => toggle(piece.id)}
            />
          ))}
        </View>
        <Entries entries={entries} />
      </ScrollView>
      <View style={styles.foot}>
        {chosen.length > 0 ? (
          <Pressable
            role="button"
            onPress={() => setLeaving(true)}
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.buttonText}>
              Take out {euros(add(chosen))}
            </Text>
          </Pressable>
        ) : (
          <Text maxFontSizeMultiplier={1.2} style={styles.hint}>
            {purse.length > 0 ? "Spending some? Tap your money." : "The purse is empty."}
          </Text>
        )}
      </View>
    </View>
  );
}

/** A purse with a snap on top, cut open at the front so you see what is in it. */
function Pouch() {
  return (
    <Svg aria-hidden width="100%" height={HEIGHT} viewBox="0 0 366 312" preserveAspectRatio="none">
      <Path
        d="M84 42C30 84 2 148 4 214c2 66 44 96 108 96h142c64 0 106-30 108-96 2-66-26-130-80-172Z"
        fill={colors.red}
      />
      <Path
        d="M98 74C56 108 30 158 31 208c1 50 32 74 84 74h136c52 0 83-24 84-74 1-50-25-100-67-134Z"
        fill={colors.redDeep}
      />
      <Rect x={70} y={32} width={226} height={22} rx={11} fill={colors.ink} />
      <Circle cx={170} cy={22} r={15} fill={colors.ink} />
      <Circle cx={197} cy={22} r={15} fill={colors.gold} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  sum: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.head,
    fontSize: 64,
    lineHeight: 74,
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  purse: { alignSelf: "center", height: HEIGHT, marginTop: 10 },
  foot: { minHeight: 64, justifyContent: "center", paddingHorizontal: 16 },
  hint: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.muted,
  },
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    backgroundColor: colors.red,
  },
  buttonText: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.white },
});
