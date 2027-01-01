import { RotateCw } from "lucide-react-native";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "./card";
import { CARD, type Front, type Person } from "./data";
import { Button, IconButton } from "./parts";
import { PictureTools } from "./picture";
import { colors, fonts, tight } from "./theme";
import { WriteTools } from "./write";

type Props = {
  side: "picture" | "write";
  front: Front;
  text: string;
  person: Person;
  onFront: (front: Front) => void;
  onText: (text: string) => void;
  onPerson: (person: Person) => void;
  onTurn: () => void;
  onDone: () => void;
};

/** Both sides share one card, so it can really turn over between the two pages. */
export function Desk(props: Props) {
  const { side, front, text, person, onFront, onText, onPerson, onTurn, onDone } = props;
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const picture = side === "picture";
  const width = Math.min(window.width - 32, window.height * 0.5, 460);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.page, { paddingTop: insets.top + 4 }]}
    >
      <View style={styles.bar}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          {picture ? "The front" : "The back"}
        </Text>
        <IconButton label={picture ? "Turn to the back" : "Turn to the front"} onPress={onTurn}>
          <RotateCw size={24} strokeWidth={2} color={colors.ink} />
        </IconButton>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Card
            front={front}
            text={text}
            person={person}
            turned={!picture}
            width={width}
            height={width / CARD}
            onCrop={(crop) => onFront({ ...front, crop })}
          />
        </View>
        <Animated.View key={side} entering={FadeIn.duration(260)}>
          {picture ? (
            <PictureTools front={front} onFront={onFront} />
          ) : (
            <WriteTools text={text} person={person} onText={onText} onPerson={onPerson} />
          )}
        </Animated.View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {picture ? (
          <Button word="Turn it over and write" onPress={onTurn} />
        ) : (
          <Button word="To the letterbox" off={text.trim() === ""} onPress={onDone} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  bar: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 16,
    paddingRight: 8,
  },
  title: {
    ...tight,
    fontFamily: fonts.fat,
    fontSize: 30,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  body: {
    flexGrow: 1,
    justifyContent: "space-between",
    gap: 24,
    paddingTop: 10,
    paddingBottom: 12,
  },
  card: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  foot: { paddingHorizontal: 16, paddingTop: 8 },
});
