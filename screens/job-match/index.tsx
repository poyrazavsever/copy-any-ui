import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { useFonts } from "expo-font";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { type Application, JOBS, SENT } from "./data";
import { JobPage } from "./job";
import { Jobs } from "./jobs";
import { PageTurn, usePages } from "./pages";
import { Sent } from "./sent";
import { colors } from "./theme";

export type Page = "jobs" | "job" | "sent";

/** Job finder: jobs near you, one job as its normal day, and where your applications stand. */
export default function JobMatch({ start = "jobs" }: { start?: Page }) {
  const [ready] = useFonts({ Sora_400Regular, Sora_600SemiBold });
  const { page, way, go, tab, back } = usePages<Page>("jobs", start);
  const [open, setOpen] = useState("baker");
  const [sent, setSent] = useState<Application[]>(SENT);
  const [coming, setComing] = useState(false);

  // Sample only: a new application is read after a few seconds. Yours hears it from your server.
  const waiting = sent.find((one) => one.fresh && one.step === 0)?.job;
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      setSent((now) =>
        now.map((one) => (one.job === waiting ? { ...one, step: 1, note: "Read just now" } : one)),
      );
    }, 3500);
    return () => clearTimeout(timer);
  }, [waiting]);

  const job = JOBS.find((one) => one.id === open) ?? JOBS[0];
  if (!ready || !job) return <View style={styles.screen} />;

  const show = (id: string) => {
    setOpen(id);
    go("job");
  };

  return (
    <View style={styles.screen}>
      <PageTurn key={page} way={way}>
        {page === "jobs" && <Jobs jobs={JOBS} sent={sent} onOpen={show} onTab={tab} />}
        {page === "job" && (
          <JobPage
            job={job}
            sent={sent.some((one) => one.job === job.id)}
            onSend={() => {
              setSent([{ job: job.id, step: 0, note: "Sent just now", fresh: true }, ...sent]);
              tab("sent");
            }}
            onSent={() => tab("sent")}
            onBack={back}
          />
        )}
        {page === "sent" && (
          <Sent
            jobs={JOBS}
            sent={sent}
            coming={coming}
            onComing={() => setComing(!coming)}
            onOpen={show}
            onWithdraw={(id) => setSent(sent.filter((one) => one.job !== id))}
            onTab={tab}
          />
        )}
      </PageTurn>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.fog },
});
