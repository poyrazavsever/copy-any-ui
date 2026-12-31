import { ArrowLeft, ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, colorsOf, dayName, type Plan, WEEK, whoLine } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const SIDE = 74;

type Props = {
  day: number;
  plans: Plan[];
  onDay: (day: number) => void;
  onRemove: (id: string) => void;
  onNew: () => void;
  onBack: () => void;
};

export function Day({ day, plans, onDay, onRemove, onNew, onBack }: Props) {
  const [picked, setPicked] = useState<string>();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const mine = plans.filter((plan) => plan.day === day).sort((a, b) => a.from - b.from);
  const open = mine.find((plan) => plan.id === picked);
  const { first, hours } = span(mine);
  const size = Math.min(width * 0.36, height * 0.17, 150);
  // Two plans beside each other need more height where the screen is narrow.
  const hour = width < 350 ? 96 : 78;
  const start = WEEK.days[0]?.day ?? day;
  const end = WEEK.days[WEEK.days.length - 1]?.day ?? day;

  return (
    <View style={styles.page}>
      <ScrollView
        tabIndex={0}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 24 }}
      >
        <View aria-live="polite" style={styles.head}>
          <Text
            aria-label={`${dayName(day)} ${day} ${WEEK.month}`}
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.number, { fontSize: size, lineHeight: size * 1.02 }]}
          >
            {day}
          </Text>
          <View style={styles.words}>
            <Text aria-hidden maxFontSizeMultiplier={1.1} style={styles.name}>
              {dayName(day)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.count}>
              {mine.length === 0
                ? "Nothing planned"
                : `${mine.length} ${mine.length === 1 ? "plan" : "plans"}, the first at ${clock(mine[0]?.from ?? 0)}`}
            </Text>
          </View>
        </View>

        <View style={{ height: hours * hour + 20 }}>
          {Array.from({ length: hours + 1 }, (_, index) => first + index).map((at) => (
            <View key={at} style={[styles.hour, { top: (at - first) * hour }]}>
              <Text maxFontSizeMultiplier={1.1} style={styles.hourWord}>
                {clock(at)}
              </Text>
              <View style={styles.line} />
            </View>
          ))}
          <View style={styles.blocks}>
            {lanes(mine).map(({ plan, lane, of }) => {
              const look = colorsOf(plan.who);
              return (
                <View
                  key={plan.id}
                  style={[
                    styles.block,
                    {
                      top: (plan.from - first) * hour + 1,
                      height: (plan.to - plan.from) * hour - 3,
                      left: `${(lane / of) * 100}%`,
                      width: `${100 / of}%`,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityLabel={`${plan.title}, ${clock(plan.from)}, ${whoLine(plan)}`}
                    aria-expanded={plan.id === picked}
                    role="button"
                    onPress={() => setPicked(plan.id === picked ? undefined : plan.id)}
                    style={({ pressed }) => [
                      styles.fill,
                      { backgroundColor: look.ground, opacity: pressed ? 0.85 : 1 },
                      plan.id === picked && styles.picked,
                    ]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.05}
                      numberOfLines={1}
                      style={[styles.title, { color: look.text }]}
                    >
                      {plan.title}
                    </Text>
                    <Text maxFontSizeMultiplier={1.05} style={[styles.who, { color: look.text }]}>
                      {whoLine(plan)}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {open ? (
          <>
            <IconButton icon={X} label="Close" onPress={() => setPicked(undefined)} />
            <View aria-live="polite" style={styles.about}>
              <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.aboutTitle}>
                {open.title}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={[styles.who, { color: colors.muted }]}>
                {clock(open.from)} to {clock(open.to)}
              </Text>
            </View>
            <IconButton
              icon={Trash2}
              label={`Remove ${open.title}`}
              dark
              onPress={() => {
                onRemove(open.id);
                setPicked(undefined);
              }}
            />
          </>
        ) : (
          <>
            <IconButton icon={ArrowLeft} label="Back to the week" onPress={onBack} />
            <View style={styles.turn}>
              <IconButton
                icon={ChevronLeft}
                label="Day before"
                off={day === start}
                onPress={() => onDay(day - 1)}
              />
              <IconButton
                icon={ChevronRight}
                label="Next day"
                off={day === end}
                onPress={() => onDay(day + 1)}
              />
            </View>
            <IconButton icon={Plus} label="New plan on this day" dark onPress={onNew} />
          </>
        )}
      </View>
    </View>
  );
}

/** Only the hours that matter: one before the first plan, one after the last, and never fewer than six. */
function span(plans: Plan[]) {
  if (plans.length === 0) return { first: 9, hours: 6 };
  const first = Math.max(0, Math.floor(plans[0]?.from ?? 9) - 1);
  const end = Math.min(24, Math.ceil(Math.max(...plans.map((plan) => plan.to))));
  return { first, hours: Math.max(6, end - first) };
}

/** Plans that touch in time form a group and share its width, each in the first free lane. */
function lanes(plans: Plan[]) {
  const groups: { plan: Plan; lane: number }[][] = [];
  let end = 0;
  for (const plan of plans) {
    if (plan.from >= end) groups.push([]);
    end = Math.max(plan.from >= end ? 0 : end, plan.to);
    const group = groups[groups.length - 1] ?? [];
    const busy = group.filter((other) => other.plan.to > plan.from).map((other) => other.lane);
    let lane = 0;
    while (busy.includes(lane)) lane += 1;
    group.push({ plan, lane });
  }
  return groups.flatMap((group) => {
    const of = Math.max(...group.map((one) => one.lane)) + 1;
    return group.map((one) => ({ ...one, of }));
  });
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  head: { flexDirection: "row", alignItems: "flex-end", gap: 14, paddingHorizontal: 18 },
  number: { ...tight, fontFamily: fonts.heavy, letterSpacing: -8, color: colors.ink },
  words: { flex: 1, paddingBottom: 18 },
  name: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  count: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  hour: {
    position: "absolute",
    right: 0,
    left: 0,
    height: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  hourWord: {
    ...tight,
    width: SIDE,
    paddingLeft: 20,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  line: { flex: 1, height: 1, backgroundColor: colors.line },
  blocks: { position: "absolute", top: 10, right: 14, bottom: 10, left: SIDE },
  block: { position: "absolute", paddingRight: 3 },
  fill: { flex: 1, overflow: "hidden", paddingHorizontal: 10, paddingTop: 7, borderRadius: 8 },
  picked: { borderWidth: 3, borderColor: colors.ink, paddingHorizontal: 7, paddingTop: 4 },
  title: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 22 },
  who: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18 },
  about: { flex: 1, justifyContent: "center", paddingHorizontal: 12 },
  aboutTitle: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 22, color: colors.ink },
  foot: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  turn: { flexDirection: "row", gap: 6 },
});
