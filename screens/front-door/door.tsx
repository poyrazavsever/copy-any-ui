import { CalendarClock, Check, Mic, MicOff, PackageCheck, Settings2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Answer, doorbell, type Rules, SENTENCES, STAGES, type Visit } from "./data";
import { Pill } from "./parts";
import { Scene } from "./scene";
import { colors, fonts, tight } from "./theme";
import { Unlock } from "./unlock";

type Props = {
  visit: Visit;
  seen: Rules["seen"];
  onSay: (answer: Answer) => void;
  onTaken: () => void;
  onDay: () => void;
  onRules: () => void;
};

/** The view from the door fills the page; what you can do about it lies under the thumb. */
export function Door({ visit, seen, onSay, onTaken, onDay, onRules }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [high, setHigh] = useState(0);
  const [talking, setTalking] = useState(false);
  const [open, setOpen] = useState(false);
  const lock = useCallback(() => setOpen(false), []);

  const here = visit === "rings" || visit === "wait";
  const [title, line] = STAGES[visit];
  const talk = (on: boolean) => {
    setTalking(on);
    doorbell.answer(on);
  };

  return (
    <View style={styles.page}>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.view} onLayout={(event) => setHigh(event.nativeEvent.layout.height)}>
          {high > 0 && (
            <View style={StyleSheet.absoluteFill}>
              <Scene width={width} height={high} visit={visit} seen={seen} />
            </View>
          )}
          <View style={[styles.corner, { top: insets.top + 8 }]}>
            <Round label="The day at the door" icon={CalendarClock} onPress={onDay} />
            <Round label="Rules for the door" icon={Settings2} onPress={onRules} />
          </View>
        </View>

        <View style={styles.words}>
          <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.title}>
            {open ? "The door is open" : title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.line}>
            {open ? "It locks again in five seconds" : talking && here ? "You are talking" : line}
          </Text>
          {SENTENCES.map((one) => {
            const said = visit === one.id || (visit === "in" && one.id === "down");
            const off = said || !here;
            return (
              <Pressable
                key={one.id}
                role="button"
                aria-label={said ? `Said: ${one.words}` : `Say: ${one.words}`}
                aria-disabled={off}
                disabled={off}
                onPress={() => {
                  // Who leaves is not on the line any more.
                  if (talking && one.id !== "wait") talk(false);
                  onSay(one.id);
                }}
                style={({ pressed }) => [styles.say, pressed && { opacity: 0.6 }]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[
                    styles.sentence,
                    said && { color: colors.porch },
                    off && !said && { color: colors.muted },
                  ]}
                >
                  {one.words}
                </Text>
                {said && <Check size={20} strokeWidth={2.6} color={colors.porch} />}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {here && !talking && <Pill word="Answer" icon={Mic} onPress={() => talk(true)} />}
        {here && talking && <Pill white word="Hang up" icon={MicOff} onPress={() => talk(false)} />}
        {visit === "down" && <Pill word="Took it in" icon={PackageCheck} onPress={onTaken} />}
        <Unlock
          open={open}
          onLock={lock}
          onOpen={() => {
            setOpen(true);
            doorbell.open();
          }}
        />
      </View>
    </View>
  );
}

type RoundProps = { label: string; icon: typeof Settings2; onPress: () => void };

function Round({ label, icon: Icon, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}
    >
      <Icon size={22} strokeWidth={2} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.dusk },
  view: { flexGrow: 1, minHeight: 232 },
  corner: { position: "absolute", right: 16, flexDirection: "row", gap: 10 },
  round: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.dusk,
    borderRadius: 24,
  },
  words: { paddingTop: 18, paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 32, lineHeight: 38, color: colors.white },
  line: {
    ...tight,
    marginBottom: 8,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    color: colors.muted,
  },
  say: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: colors.raised,
  },
  sentence: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.strong,
    fontSize: 18,
    color: colors.white,
  },
  foot: { flexDirection: "row", gap: 10, paddingTop: 10, paddingHorizontal: 20 },
});
