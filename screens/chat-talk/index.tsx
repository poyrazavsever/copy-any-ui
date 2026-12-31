import { NunitoSans_500Medium } from "@expo-google-fonts/nunito-sans/500Medium";
import { NunitoSans_700Bold } from "@expo-google-fonts/nunito-sans/700Bold";
import { NunitoSans_800ExtraBold } from "@expo-google-fonts/nunito-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Chat } from "./chat";
import { Chats } from "./chats";
import { PageTurn, usePages } from "./pages";
import { PersonPage } from "./person";
import { colors } from "./theme";
import { useThreads } from "./threads";

export type Page = "chats" | "chat" | "person";

/** Messenger: your people, one conversation, and the person behind it. */
export default function ChatTalk({ start = "chats" }: { start?: Page }) {
  const [ready] = useFonts({ NunitoSans_500Medium, NunitoSans_700Bold, NunitoSans_800ExtraBold });
  const { page, way, go, back } = usePages<Page>("chats", start);
  const [open, setOpen] = useState("edda");
  const { people, threads, typing, send, remove, change } = useThreads(
    page === "chat" ? open : null,
  );

  const person = people.find((one) => one.id === open) ?? people[0];
  if (!ready || !person) return <View style={styles.screen} />;
  const messages = threads[person.id] ?? [];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "chats" && (
          <Chats
            people={people}
            threads={threads}
            typing={typing}
            onOpen={(id) => {
              setOpen(id);
              change(id, { unread: 0 });
              go("chat");
            }}
          />
        )}
        {page === "chat" && (
          <Chat
            person={person}
            messages={messages}
            typing={typing.includes(person.id)}
            onSend={(text, reply) => send(person.id, text, reply)}
            onRemove={(message) => remove(person.id, message)}
            onPerson={() => go("person")}
            onBack={back}
          />
        )}
        {page === "person" && (
          <PersonPage
            person={person}
            photos={messages.flatMap((one) => one.photo ?? [])}
            onChange={(part) => change(person.id, part)}
            onWrite={() => {
              change(person.id, { unread: 0 });
              go("chat");
            }}
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
