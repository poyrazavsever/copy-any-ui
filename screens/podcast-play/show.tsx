import { Check, ChevronLeft, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TalkingCover } from "./cover";
import { long, PARTS, type Show } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  show: Show;
  queue: string[];
  heard: Record<string, number>;
  followed: boolean;
  onFollow: () => void;
  onQueue: (id: string) => void;
  onPlay: (id: string) => void;
  onBack: () => void;
};

/** One show: its cover as large as the phone, then the parts as a plain list. */
export function ShowPage(props: Props) {
  const { show, queue, heard, followed, onFollow, onQueue, onPlay, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const tall = Math.min(width, height * 0.47);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TalkingCover show={show} height={tall} />
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {show.name}
          </Text>
          <Text style={styles.line}>{show.line}</Text>
          <Pressable
            role="button"
            aria-pressed={followed}
            onPress={onFollow}
            style={({ pressed }) => [
              styles.follow,
              followed && styles.following,
              pressed && { opacity: 0.7 },
            ]}
          >
            {followed && <Check size={20} strokeWidth={2.6} color={colors.paper} />}
            <Text style={[styles.followWord, followed && { color: colors.paper }]}>
              {followed ? "Following" : "Follow"}
            </Text>
          </Pressable>
        </View>

        {PARTS.filter((part) => part.show === show.id).map((part) => {
          const at = heard[part.id] ?? 0;
          const waiting = queue.includes(part.id);
          return (
            <View key={part.id} style={styles.row}>
              <Pressable
                role="button"
                aria-label={`Play ${part.title}`}
                onPress={() => onPlay(part.id)}
                style={({ pressed }) => [styles.words, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.name}>{part.title}</Text>
                <Text style={styles.quiet}>
                  {part.day}, {at > 0 ? `${long(part.seconds - at)} left` : long(part.seconds)}
                </Text>
              </Pressable>
              {/* What is on right now cannot leave the queue. */}
              {part.id !== queue[0] && (
                <IconButton
                  icon={waiting ? Check : Plus}
                  label={
                    waiting ? `Take ${part.title} out of Up next` : `Add ${part.title} to Up next`
                  }
                  onPress={() => onQueue(part.id)}
                />
              )}
            </View>
          );
        })}
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 8 }]}>
        <IconButton icon={ChevronLeft} label="Back" solid onPress={onBack} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingBottom: 24 },
  back: { position: "absolute", left: 16 },
  head: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 16 },
  title: { ...tight, fontFamily: fonts.heavy, fontSize: 36, lineHeight: 43, color: colors.paper },
  line: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.mist,
  },
  follow: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 46,
    marginTop: 18,
    paddingHorizontal: 20,
    borderRadius: 23,
    backgroundColor: colors.paper,
  },
  following: { backgroundColor: colors.raised },
  followWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 20,
    paddingRight: 10,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  words: { flex: 1, gap: 4, paddingVertical: 16 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.paper },
  quiet: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.mist },
});
