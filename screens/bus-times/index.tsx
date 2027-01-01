import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk/800ExtraBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { BOUGHT, GAP, LINES, type Line, nextBus, TICKET } from "./data";
import { PageTurn, usePages } from "./pages";
import { Ride } from "./ride";
import { Stop } from "./stop";
import { colors } from "./theme";
import { Ticket } from "./ticket";

export type Page = "stop" | "ride" | "ticket";

/** In this sample a minute is over in a few seconds. Take the real clock and live buses instead. */
const WAITING = 9000;
const DRIVING = 3200;

const SAMPLE = { line: LINES[0], from: LINES[0].first, goal: 3 };

/** See the buses come closer, ride along, and get off at the right stop. */
export default function BusTimes({ start = "stop" }: { start?: Page }) {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
  });
  const { page, way, go, back } = usePages<Page>(["stop", "ride", "ticket"], start);
  // Minutes since the sample began. Everything on the three pages follows from it.
  const [passed, setPassed] = useState(start === "ride" ? SAMPLE.from : 0);
  const [ride, setRide] = useState(SAMPLE);
  const [bought, setBought] = useState(BOUGHT);

  const pace = page === "ride" ? DRIVING : WAITING;
  const arrived = passed - ride.from >= (ride.goal + 1) * GAP;
  const stands = page === "ride" && arrived;
  useEffect(() => {
    if (!ready || stands) return;
    const timer = setTimeout(() => setPassed(passed + 1), pace);
    return () => clearTimeout(timer);
  }, [ready, stands, passed, pace]);

  if (!ready) return <View style={styles.screen} />;

  const allDay = bought.today >= TICKET.cap;
  const left = bought.at + TICKET.minutes - passed;
  const getOn = (line: Line) => {
    // The bus you tapped is the one you sit in: time jumps to when it was at the stop.
    const from = passed + nextBus(line, passed).due;
    setPassed(from);
    setRide({ line, from, goal: line.stops.length - 1 });
    go("ride");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "stop" && (
          <Stop
            passed={passed}
            pace={pace}
            left={allDay ? "All day" : left > 0 ? `${left} min left` : "Ran out"}
            onRide={getOn}
            onTicket={() => go("ticket")}
          />
        )}
        {page === "ride" && (
          <Ride
            line={ride.line}
            from={ride.from}
            goal={ride.goal}
            passed={passed}
            pace={pace}
            onGoal={(goal) => setRide({ ...ride, goal })}
            onTicket={() => go("ticket")}
            onDone={() => go("stop")}
            onBack={back}
          />
        )}
        {page === "ticket" && (
          <Ticket
            left={left}
            until={bought.at + TICKET.minutes}
            today={bought.today}
            onBuy={() => setBought({ at: passed, today: bought.today + 1 })}
            onBack={back}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.paper },
});
