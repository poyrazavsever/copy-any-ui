import { Epilogue_500Medium } from "@expo-google-fonts/epilogue/500Medium";
import { Epilogue_700Bold } from "@expo-google-fonts/epilogue/700Bold";
import { Epilogue_800ExtraBold } from "@expo-google-fonts/epilogue/800ExtraBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FOLLOWED, HEARD, partOf, QUEUE, showOf } from "./data";
import { Listen } from "./listen";
import { PageTurn, usePages } from "./pages";
import { Mini } from "./parts";
import { Player } from "./player";
import { ShowPage } from "./show";
import { colors } from "./theme";

export type Page = "listen" | "show" | "player";

/** Podcasts: a queue told in minutes, one show, and a player whose cover moves with the voice. */
export default function PodcastPlay({ start = "listen" }: { start?: Page }) {
  const [ready] = useFonts({ Epilogue_500Medium, Epilogue_700Bold, Epilogue_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { page, way, go, back } = usePages<Page>("listen", start);
  const [queue, setQueue] = useState(QUEUE);
  const [heard, setHeard] = useState(HEARD);
  const [playing, setPlaying] = useState(start === "player");
  const [speed, setSpeed] = useState(1);
  const [sleep, setSleep] = useState<number | null>(null);
  const [showId, setShowId] = useState("salt");
  const [followed, setFollowed] = useState(FOLLOWED);

  const now = queue[0] ?? "";
  const part = partOf(now);
  const at = heard[now] ?? 0;

  // No sound here, only the clock. Put your audio player's position in its place.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setHeard((all) => ({ ...all, [now]: (all[now] ?? 0) + 1 })),
      1000 / speed,
    );
    return () => clearInterval(timer);
  }, [playing, speed, now]);

  // At the end the next one starts; the last one stops and goes back to its beginning.
  useEffect(() => {
    if (at < part.seconds) return;
    setHeard((all) => ({ ...all, [now]: 0 }));
    if (queue.length > 1) setQueue(queue.slice(1));
    else setPlaying(false);
  }, [at, part, now, queue]);

  const timing = playing && sleep !== null;
  useEffect(() => {
    if (!timing) return;
    const timer = setInterval(() => setSleep((left) => (left ? left - 1 : left)), 1000);
    return () => clearInterval(timer);
  }, [timing]);
  useEffect(() => {
    if (sleep !== 0) return;
    setPlaying(false);
    setSleep(null);
  }, [sleep]);

  if (!ready) return <View style={styles.screen} />;

  const play = (id: string) => {
    setQueue([id, ...queue.filter((other) => other !== id)]);
    setPlaying(true);
    go("player");
  };
  const openShow = (id: string) => {
    setShowId(id);
    go("show");
  };
  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((other) => other !== id) : [...list, id];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "listen" && (
          <Listen
            queue={queue}
            heard={heard}
            playing={playing}
            onPlay={() => setPlaying(!playing)}
            onOpen={() => go("player")}
            onPick={play}
            onShow={openShow}
          />
        )}
        {page === "show" && (
          <>
            <ShowPage
              show={showOf(showId)}
              queue={queue}
              heard={heard}
              followed={followed.includes(showId)}
              onFollow={() => setFollowed(toggle(followed, showId))}
              onQueue={(id) => setQueue(toggle(queue, id))}
              onPlay={play}
              onBack={back}
            />
            <Mini
              part={part}
              at={at}
              playing={playing}
              bottom={insets.bottom}
              onPlay={() => setPlaying(!playing)}
              onOpen={() => go("player")}
            />
          </>
        )}
        {page === "player" && (
          <Player
            part={part}
            at={at}
            playing={playing}
            speed={speed}
            sleep={sleep}
            onPlay={() => setPlaying(!playing)}
            onSeek={(to) =>
              setHeard({ ...heard, [now]: Math.min(part.seconds - 1, Math.max(0, to)) })
            }
            onSpeed={setSpeed}
            onSleep={setSleep}
            onShow={() => openShow(part.show)}
            onBack={back}
          />
        )}
      </PageTurn>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.ground },
});
