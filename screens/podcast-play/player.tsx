import type { LucideIcon } from "lucide-react-native";
import { ChevronDown, ListMusic, Moon, RotateCcw, RotateCw } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TalkingCover } from "./cover";
import { chapterAt, clock, type Part, SLEEPS, SPEEDS, showOf } from "./data";
import { IconButton, PlayButton } from "./parts";
import { type Choice, Sheet } from "./sheet";
import { colors, fonts, tight } from "./theme";
import { Wave } from "./wave";

type Props = {
  part: Part;
  at: number;
  playing: boolean;
  speed: number;
  /** Seconds until it goes quiet, or null. */
  sleep: number | null;
  onPlay: () => void;
  onSeek: (seconds: number) => void;
  onSpeed: (speed: number) => void;
  onSleep: (seconds: number | null) => void;
  onShow: () => void;
  onBack: () => void;
};

const TITLES = { chapters: "Chapters", speed: "Speed", sleep: "Go quiet after" };

/** The player: the cover moves with the voice, the wave below is the way through the part. */
export function Player(props: Props) {
  const { part, at, playing, speed, sleep, onPlay, onSeek, onSpeed, onSleep, onShow, onBack } =
    props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState<keyof typeof TITLES | null>(null);
  const short = height < 680;
  const room = height - insets.top - insets.bottom;
  const size = Math.max(130, Math.min(width - 48, room - (short ? 372 : 400)));
  const chapter = chapterAt(part, at);
  const show = showOf(part.show);

  const pick = (action: () => void) => () => {
    action();
    setOpen(null);
  };
  const choices: Record<keyof typeof TITLES, Choice[]> = {
    chapters: part.chapters.map(([start, name], i) => ({
      name,
      note: clock(start * 60),
      on: i === chapter,
      onPress: pick(() => onSeek(start * 60)),
    })),
    speed: SPEEDS.map((value) => ({
      name: `${value}x`,
      on: value === speed,
      onPress: pick(() => onSpeed(value)),
    })),
    sleep: [
      { name: "Keep playing", on: sleep === null, onPress: pick(() => onSleep(null)) },
      ...SLEEPS.map((value) => ({
        name: `${value} minutes`,
        on: sleep !== null && Math.ceil(sleep / 60) === value,
        onPress: pick(() => onSleep(value * 60)),
      })),
    ],
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 4, paddingBottom: insets.bottom + 8 },
        ]}
      >
        <View style={styles.bar}>
          <IconButton icon={ChevronDown} label="Back" onPress={onBack} />
          <Pressable
            role="button"
            aria-label={`Go to ${show.name}`}
            onPress={onShow}
            style={({ pressed }) => [styles.show, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.showName}>
              {show.name}
            </Text>
          </Pressable>
        </View>

        <TalkingCover show={show} height={size} radius={20} on={playing} />

        <View>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {part.title}
          </Text>
          <Text style={styles.chapter}>{part.chapters[chapter]?.[1]}</Text>
        </View>

        <View>
          <Wave
            part={part}
            at={at}
            second={playing ? 1000 / speed : 0}
            height={short ? 48 : 60}
            onSeek={onSeek}
          />
          <View style={styles.times}>
            <Text style={styles.clock}>{clock(at)}</Text>
            <Text style={styles.clock}>{clock(part.seconds - at)} left</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <Skip icon={RotateCcw} by={-15} onPress={() => onSeek(at - 15)} />
          <PlayButton playing={playing} size={short ? 64 : 76} onPress={onPlay} />
          <Skip icon={RotateCw} by={30} onPress={() => onSeek(at + 30)} />
        </View>

        <View style={styles.tools}>
          <Tool label={`Speed, ${speed}x`} word={`${speed}x`} onPress={() => setOpen("speed")} />
          <Tool label="Chapters" word="Chapters" onPress={() => setOpen("chapters")}>
            <ListMusic size={20} strokeWidth={2.2} color={colors.paper} />
          </Tool>
          <Tool
            label="Sleep timer"
            word={sleep === null ? "Sleep" : `${Math.ceil(sleep / 60)} min`}
            onPress={() => setOpen("sleep")}
          >
            <Moon size={20} strokeWidth={2.2} color={colors.paper} />
          </Tool>
        </View>
      </ScrollView>
      {open && <Sheet title={TITLES[open]} choices={choices[open]} onClose={() => setOpen(null)} />}
    </View>
  );
}

type SkipProps = { icon: LucideIcon; by: number; onPress: () => void };

function Skip({ icon: Icon, by, onPress }: SkipProps) {
  return (
    <Pressable
      role="button"
      aria-label={`${by < 0 ? "Back" : "On"} ${Math.abs(by)} seconds`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.skip,
        by < 0 && { flexDirection: "row-reverse" },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.1} style={styles.toolWord}>
        {Math.abs(by)}
      </Text>
      <Icon size={26} strokeWidth={2.2} color={colors.paper} />
    </Pressable>
  );
}

type ToolProps = { label: string; word: string; onPress: () => void; children?: ReactNode };

function Tool({ label, word, onPress, children }: ToolProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, pressed && { opacity: 0.6 }]}
    >
      {children}
      <Text maxFontSizeMultiplier={1.2} style={styles.toolWord}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "space-between", gap: 10, paddingHorizontal: 24 },
  bar: { flexDirection: "row", alignItems: "center", marginHorizontal: -12 },
  show: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "flex-end",
    paddingRight: 12,
  },
  showName: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.paper },
  title: { ...tight, fontFamily: fonts.heavy, fontSize: 27, lineHeight: 34, color: colors.paper },
  chapter: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.mist,
  },
  times: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  clock: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.mist,
  },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 24 },
  skip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minWidth: 64,
    minHeight: 52,
  },
  tools: { flexDirection: "row", justifyContent: "space-between", marginHorizontal: -8 },
  tool: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minWidth: 56,
    minHeight: 48,
    paddingHorizontal: 8,
  },
  toolWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.paper },
});
