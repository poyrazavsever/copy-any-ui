import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EDITION, minutes, minutesOf, type Story } from "./data";
import { Heads } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  stories: Story[];
  read: string[];
  onOpen: (id: string) => void;
  onSaved: () => void;
};

export function Today({ stories, read, onOpen, onSaved }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [lead, ...rest] = stories;
  const left = minutesOf(stories.filter((one) => !read.includes(one.id)).map((one) => one.id));

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40 }}
    >
      <Heads page="today" onPage={(page) => page === "saved" && onSaved()} />
      <Text maxFontSizeMultiplier={1.3} style={styles.day}>
        {`${EDITION.day}, ${left === 0 ? "all read" : `${minutes(left)} to read`}`}
      </Text>

      {lead && (
        <Pressable
          role="button"
          aria-label={`${lead.title}, ${minutes(lead.minutes)}`}
          onPress={() => onOpen(lead.id)}
          style={({ pressed }) => pressed && { opacity: 0.8 }}
        >
          {lead.picture && (
            <Image
              source={lead.picture.source}
              alt={lead.picture.about}
              contentFit="cover"
              contentPosition={{ top: "42%", left: "50%" }}
              style={{ width, height: Math.min(width * 0.7, height * 0.36) }}
            />
          )}
          <View style={styles.lead}>
            <Minutes story={lead} read={read.includes(lead.id)} />
            <View style={styles.words}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.leadTitle, width < 350 && { fontSize: 25, lineHeight: 29 }]}
              >
                {lead.title}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={styles.intro}>
                {lead.intro}
              </Text>
            </View>
          </View>
        </Pressable>
      )}

      {rest.map((story) => (
        <Pressable
          key={story.id}
          role="button"
          aria-label={`${story.title}, ${minutes(story.minutes)}`}
          onPress={() => onOpen(story.id)}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.5 }]}
        >
          <Minutes story={story} read={read.includes(story.id)} />
          <Text maxFontSizeMultiplier={1.3} style={[styles.words, styles.title]}>
            {story.title}
          </Text>
        </Pressable>
      ))}

      <View style={styles.end}>
        <View style={styles.stop} />
        <Text maxFontSizeMultiplier={1.2} style={styles.endTitle}>
          That is all for today.
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.intro}>
          {EDITION.next}
        </Text>
      </View>
    </ScrollView>
  );
}

/** Stories are numbered by the minutes they take. A read one gets a tick instead. */
function Minutes({ story, read }: { story: Story; read: boolean }) {
  return (
    <View style={styles.minutes}>
      {read ? (
        <Check size={26} strokeWidth={2.2} color={colors.faint} />
      ) : (
        <Text maxFontSizeMultiplier={1.15} style={styles.number}>
          {story.minutes}
        </Text>
      )}
      <Text maxFontSizeMultiplier={1.15} style={styles.unit}>
        {read ? "read" : "min"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bone },
  day: {
    ...tight,
    marginBottom: 18,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  lead: { flexDirection: "row", paddingHorizontal: 20, paddingTop: 18, paddingBottom: 22 },
  minutes: { width: 52 },
  number: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 34,
    letterSpacing: -1,
    color: colors.blue,
  },
  unit: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  words: { flex: 1 },
  leadTitle: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  intro: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  row: {
    flexDirection: "row",
    minHeight: 92,
    marginHorizontal: 20,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  title: {
    ...tight,
    fontFamily: fonts.title,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  end: {
    marginHorizontal: 20,
    paddingTop: 28,
    paddingLeft: 52,
    borderTopWidth: 2,
    borderTopColor: colors.ink,
  },
  stop: {
    position: "absolute",
    top: 34,
    left: 0,
    width: 18,
    height: 18,
    backgroundColor: colors.blue,
  },
  endTitle: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.5,
    color: colors.ink,
  },
});
