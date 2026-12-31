import { ArrowLeft } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bubble } from "./bubble";
import { Composer } from "./composer";
import { inShort, type Message, type Person, type Photo } from "./data";
import { Dots } from "./dots";
import { Face, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Viewer } from "./viewer";

type Props = {
  person: Person;
  messages: Message[];
  typing: boolean;
  onSend: (text: string, reply?: string) => void;
  onRemove: (message: string) => void;
  onPerson: () => void;
  onBack: () => void;
};

/** One conversation. Swipe a message to answer it, tap it for reply and delete. */
export function Chat({ person, messages, typing, onSend, onRemove, onPerson, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const list = useRef<ScrollViewInstance>(null);
  const seen = useRef(0);
  const [menu, setMenu] = useState<string | null>(null);
  const [reply, setReply] = useState<Message | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);

  const answer = (message: Message) => {
    setReply(message);
    setMenu(null);
  };

  return (
    <View style={styles.page}>
      <KeyboardAvoidingView behavior="padding" style={styles.page}>
        <View style={[styles.head, { paddingTop: insets.top + 4 }]}>
          <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
          <Pressable
            role="button"
            aria-label={`About ${person.name}`}
            onPress={onPerson}
            style={({ pressed }) => [styles.who, pressed && { opacity: 0.6 }]}
          >
            <Face person={person} size={44} style={styles.face} />
            <View style={styles.names}>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={styles.name}>
                {person.name}
              </Text>
              <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.seen}>
                {typing ? "Typing…" : person.seen}
              </Text>
            </View>
          </Pressable>
        </View>

        <ScrollView
          ref={list}
          keyboardShouldPersistTaps="handled"
          // A chat opens at its end, and follows every new message there.
          onContentSizeChange={() => {
            const count = messages.length + (typing ? 1 : 0);
            const more = count > seen.current || messages.at(-1)?.id === menu;
            if (more) list.current?.scrollToEnd({ animated: seen.current > 0 });
            seen.current = count;
          }}
          onLayout={() => list.current?.scrollToEnd({ animated: false })}
          contentContainerStyle={styles.list}
        >
          {messages.map((message, index) => (
            <Bubble
              key={message.id}
              message={message}
              name={person.name}
              // Messages by the same person sit close together.
              close={messages[index - 1]?.mine === message.mine}
              menu={menu === message.id}
              onMenu={() => setMenu(menu === message.id ? null : message.id)}
              onReply={() => answer(message)}
              onRemove={() => {
                setMenu(null);
                if (reply?.id === message.id) setReply(null);
                onRemove(message.id);
              }}
              onPhoto={setPhoto}
            />
          ))}
          {typing && <Dots />}
        </ScrollView>

        <Composer
          bottom={insets.bottom}
          reply={reply ? { name: reply.mine ? "You" : person.name, words: inShort(reply) } : null}
          onDrop={() => setReply(null)}
          onSend={(text) => {
            onSend(text, reply ? inShort(reply) : undefined);
            setReply(null);
            setMenu(null);
          }}
        />
      </KeyboardAvoidingView>
      {photo && <Viewer photo={photo} onClose={() => setPhoto(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingBottom: 8 },
  who: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52 },
  face: { width: 44, height: 44, borderRadius: 22 },
  names: { flex: 1 },
  name: { ...tight, fontFamily: fonts.heavy, fontSize: 19, lineHeight: 25, color: colors.teal },
  seen: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
  list: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 16, paddingVertical: 12 },
});
