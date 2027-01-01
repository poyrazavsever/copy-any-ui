import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HOME, HOUSES, type Note as NoteData } from "./data";
import { House } from "./house";
import { Back, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { note: NoteData; helping: boolean; onHelp: () => void; onBack: () => void };

export function Note({ note, helping, onHelp, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.088, 38);
  const stage = Math.min(height * 0.34, width * 0.86);
  const house = HOUSES.find((one) => one.number === note.house);
  const mine = note.house === HOME;
  const many = note.replies.length + (helping ? 1 : 0);
  const replies = many === 0 ? "No replies yet" : many === 1 ? "1 reply" : `${many} replies`;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 10 }}>
        <View
          style={[
            styles.stage,
            {
              height: stage + insets.top,
              backgroundColor: note.picture ? colors.brick : colors.sky,
            },
          ]}
        >
          {note.picture ? (
            <Image
              source={note.picture}
              alt={note.title}
              contentFit="contain"
              contentPosition="bottom"
              style={{ width: width * 0.8, height: stage + insets.top * 0.3 }}
            />
          ) : (
            house && (
              <>
                <House look={house} width={(stage * 86) / house.high} lit />
                <View style={styles.grass} />
              </>
            )
          )}
          <View style={[styles.back, { top: insets.top }]}>
            <Back color={note.picture ? colors.paper : colors.ink} onPress={onBack} />
          </View>
        </View>
        <View style={styles.side}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.18 }]}
          >
            {note.title}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.small}>
            {`${note.name}, No. ${note.house}. ${note.when}`}
          </Text>
          {note.text && (
            <Text maxFontSizeMultiplier={1.4} style={styles.text}>
              {note.text}
            </Text>
          )}
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
            {replies}
          </Text>
          {helping && <Reply name="You" house={HOME} text="I can help. Ring me any time." />}
          {note.replies.map((reply) => (
            <Reply key={reply.name} {...reply} />
          ))}
        </View>
      </ScrollView>
      {mine ? (
        <Foot quiet word="Back to the street" onPress={onBack} />
      ) : (
        <Foot quiet={helping} word={helping ? "Take it back" : "I can help"} onPress={onHelp} />
      )}
    </View>
  );
}

function Reply({ name, house, text }: { name: string; house: number; text: string }) {
  return (
    <View style={styles.reply}>
      <Text maxFontSizeMultiplier={1.2} style={styles.who}>
        {name}
        <Text style={styles.small}>{`  No. ${house}`}</Text>
      </Text>
      <Text maxFontSizeMultiplier={1.4} style={styles.said}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  stage: { alignItems: "center", justifyContent: "flex-end", overflow: "hidden" },
  grass: { alignSelf: "stretch", height: 22, backgroundColor: colors.grass },
  back: { position: "absolute", left: 20 },
  side: { paddingHorizontal: 20, paddingTop: 20 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -0.6, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.muted },
  text: {
    ...tight,
    paddingTop: 12,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.ink,
  },
  count: {
    ...tight,
    paddingTop: 22,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  reply: { paddingTop: 12 },
  who: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22, color: colors.ink },
  said: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
});
