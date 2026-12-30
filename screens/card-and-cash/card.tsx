import { type LucideIcon, Minus, Plus, RefreshCw, Snowflake } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BankCard } from "./bank-card";
import { money } from "./data";
import { TopBar } from "./parts";
import { colors, fonts, tight } from "./theme";

const STEP = 5000;
const MOST = 100000;

type Props = {
  frozen: boolean;
  spent: number;
  limit: number;
  onFreeze: () => void;
  onLimit: (cents: number) => void;
  onBack: () => void;
};

export function CardPage({ frozen, spent, limit, onFreeze, onLimit, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [back, setBack] = useState(false);
  const card = Math.min((width - 48) * 0.68, (height * 0.46) / 1.586);
  // The limit can't go under what is already spent.
  const lower = limit - STEP >= spent;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + 6,
        paddingBottom: Math.max(insets.bottom, 16) + 8,
        paddingHorizontal: 24,
      }}
    >
      <TopBar title="Your card" onBack={onBack} />

      <View style={styles.stage}>
        <BankCard width={card} back={back} frozen={frozen} onFlip={() => setBack(!back)} />
        <View style={styles.tools}>
          <Tool icon={RefreshCw} word={back ? "Front" : "Details"} onPress={() => setBack(!back)} />
          <Tool
            icon={Snowflake}
            word={frozen ? "Unfreeze" : "Freeze"}
            on={frozen}
            onPress={onFreeze}
          />
        </View>
      </View>

      <View style={styles.limit}>
        <Text role="heading" style={styles.spent}>
          {money(spent)}
        </Text>
        <Text style={styles.note}>paid by card this week</Text>
        <View aria-hidden style={styles.track}>
          <View style={[styles.fill, { width: `${Math.min(100, (spent / limit) * 100)}%` }]} />
        </View>
        <View style={styles.row}>
          <View style={styles.words}>
            <Text style={styles.name}>Weekly limit</Text>
            <Text aria-live="polite" style={styles.note}>
              {money(limit)}
            </Text>
          </View>
          <Round
            icon={Minus}
            label="Lower the limit by €50"
            off={!lower}
            onPress={() => onLimit(limit - STEP)}
          />
          <Round
            icon={Plus}
            label="Raise the limit by €50"
            off={limit >= MOST}
            onPress={() => onLimit(limit + STEP)}
          />
        </View>
      </View>
    </ScrollView>
  );
}

type ToolProps = { icon: LucideIcon; word: string; on?: boolean; onPress: () => void };

function Tool({ icon: Icon, word, on = false, onPress }: ToolProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.tool,
        on && { backgroundColor: colors.forest },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icon size={24} strokeWidth={1.8} color={on ? colors.onForest : colors.forest} />
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.toolWord, on && { color: colors.onForest }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

type RoundProps = { icon: LucideIcon; label: string; off: boolean; onPress: () => void };

function Round({ icon: Icon, label, off, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.round, off && { opacity: 0.4 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={22} color={colors.forest} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  stage: { flexDirection: "row", gap: 12, marginTop: 14 },
  tools: { flex: 1, gap: 12 },
  tool: {
    flex: 1,
    justifyContent: "space-between",
    padding: 14,
    backgroundColor: colors.tint,
    borderRadius: 18,
  },
  toolWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.forest },
  limit: { flex: 1, justifyContent: "flex-end", paddingTop: 28 },
  spent: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 52,
    lineHeight: 60,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  track: { height: 12, marginTop: 18, backgroundColor: colors.line, borderRadius: 6 },
  fill: { height: 12, backgroundColor: colors.forest, borderRadius: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 20 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.ink },
  round: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.butter,
    borderRadius: 14,
  },
});
