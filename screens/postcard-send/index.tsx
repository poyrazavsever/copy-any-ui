import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PEOPLE, type Person, SAMPLE } from "./data";
import { Desk } from "./desk";
import { PageTurn, usePages } from "./pages";
import { colors } from "./theme";
import { Way } from "./way";

export type Page = "picture" | "write" | "way";

/** A postcard with two sides: pick the front, turn it over, write, and send it on paper. */
export default function PostcardSend({ start = "picture" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>("picture", start);
  const [front, setFront] = useState(SAMPLE.front);
  const [text, setText] = useState(SAMPLE.text);
  const [person, setPerson] = useState(PEOPLE[0] as Person);
  const [to, setTo] = useState(PEOPLE.map((one) => one.id));
  const [sent, setSent] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      {/* Front and back are one page to the eye: the card turns, the page stays. */}
      <PageTurn key={page === "way" ? "way" : "desk"} way={way}>
        {page === "way" ? (
          <Way
            front={front}
            to={to}
            sent={sent}
            onTo={setTo}
            onSend={() => setSent(true)}
            onAgain={() => {
              setSent(false);
              setText("");
              setFront({ ...front, words: "" });
              go("picture");
            }}
            onBack={() => {
              setSent(false);
              if (sent) go("picture");
              else back();
            }}
          />
        ) : (
          <Desk
            side={page}
            front={front}
            text={text}
            person={person}
            onFront={setFront}
            onText={setText}
            onPerson={setPerson}
            onTurn={() => go(page === "picture" ? "write" : "picture")}
            onDone={() => go("way")}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.sky },
});
