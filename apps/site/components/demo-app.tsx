"use client";

import { ArrowUpRight, Bell, Check, Command, Download, Search, Sparkles } from "lucide-react";
import { type ReactNode, useCallback, useRef, useState } from "react";
import {
  ActionButton,
  activity,
  at,
  Bars,
  CustomerRows,
  customers,
  initials,
  LineChart,
  Nav,
  NotifyProvider,
  PAGES,
  type Page,
  Ring,
  SettingsFields,
  stats,
} from "@/components/demo/parts";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { type DemoLayout, layoutOf } from "@/lib/design-layouts";
import { getDesign } from "@/lib/designs";
import { cn } from "@/lib/utils";
import { AbodeShell } from "./demo/abode";
import { AlmanacShell } from "./demo/almanac";
import { AtlasShell } from "./demo/atlas";
import { BasketShell } from "./demo/basket";
import { BeaconShell } from "./demo/beacon";
import { BezierShell } from "./demo/bezier";
import { BillfoldShell } from "./demo/billfold";
import { BlockprintShell } from "./demo/blockprint";
import { BrassShell } from "./demo/brass";
import { BroadsheetShell } from "./demo/broadsheet";
import { CassetteShell } from "./demo/cassette";
import { ChimeShell } from "./demo/chime";
import { ChorusShell } from "./demo/chorus";
import { CitrusShell } from "./demo/citrus";
import { CourierShell } from "./demo/courier";
import { CueShell } from "./demo/cue";
import { DarkroomShell } from "./demo/darkroom";
import { DewpointShell } from "./demo/dewpoint";
import { DispatchShell } from "./demo/dispatch";
import { DocketShell } from "./demo/docket";
import { DuskShell } from "./demo/dusk";
import { ExhaleShell } from "./demo/exhale";
import { FernleafShell } from "./demo/fernleaf";
import { FieldbookShell } from "./demo/fieldbook";
import { FixtureShell } from "./demo/fixture";
import { FolioShell } from "./demo/folio";
import { FrostShell } from "./demo/frost";
import { GaugeShell } from "./demo/gauge";
import { GavelShell } from "./demo/gavel";
import { GouacheShell } from "./demo/gouache";
import { GuildShell } from "./demo/guild";
import { HarborShell } from "./demo/harbor";
import { HopperShell } from "./demo/hopper";
import { IsleShell } from "./demo/isle";
import { JoineryShell } from "./demo/joinery";
import { KernShell } from "./demo/kern";
import { LanyardShell } from "./demo/lanyard";
import { LarchShell } from "./demo/larch";
import { LarderShell } from "./demo/larder";
import { LatchShell } from "./demo/latch";
import { LatticeShell } from "./demo/lattice";
import { LedgerShell } from "./demo/ledger";
import { LineupShell } from "./demo/lineup";
import { LodgeShell } from "./demo/lodge";
import { MarginaliaShell } from "./demo/marginalia";
import { MarqueeShell } from "./demo/marquee";
import { MatineeShell } from "./demo/matinee";
import { MeadowShell } from "./demo/meadow";
import { MurmurShell } from "./demo/murmur";
import { NightshiftShell } from "./demo/nightshift";
import { NotebookSettings } from "./demo/notebook";
import { OrbitShell } from "./demo/orbit";
import { PaperSettings } from "./demo/paper";
import { ParcelShell } from "./demo/parcel";
import { ParleyShell } from "./demo/parley";
import { PocketShell } from "./demo/pocket";
import { PodiumShell } from "./demo/podium";
import { PostmarkShell } from "./demo/postmark";
import { PotluckShell } from "./demo/potluck";
import { PrismShell } from "./demo/prism";
import { QuireShell } from "./demo/quire";
import { RelayShell } from "./demo/relay";
import { RemarkShell } from "./demo/remark";
import { RibbonShell } from "./demo/ribbon";
import { RiddleShell } from "./demo/riddle";
import { RolodexShell } from "./demo/rolodex";
import { RosterShell } from "./demo/roster";
import { RsvpShell } from "./demo/rsvp";
import { ScatterShell } from "./demo/scatter";
import { SlateShell } from "./demo/slate";
import { SorbetShell } from "./demo/sorbet";
import { SpliceShell } from "./demo/splice";
import { SplitflapShell } from "./demo/splitflap";
import { SproutShell } from "./demo/sprout";
import { StrataShell } from "./demo/strata";
import { SundownShell } from "./demo/sundown";
import { SwatchShell } from "./demo/swatch";
import { SwitchboardShell } from "./demo/switchboard";
import { TallyShell } from "./demo/tally";
import { TerminalShell } from "./demo/terminal";
import { TerrariumShell } from "./demo/terrarium";
import { TidepoolShell } from "./demo/tidepool";
import { TrailheadShell } from "./demo/trailhead";
import { TrellisShell } from "./demo/trellis";
import { TumblerShell } from "./demo/tumbler";
import { VersusShell } from "./demo/versus";
import { ViaductShell } from "./demo/viaduct";
import { VoltageShell } from "./demo/voltage";
import { WavelengthShell } from "./demo/wavelength";
import { WaypointShell } from "./demo/waypoint";

type ShellProps = { page: Page; onPage: (p: Page) => void };

/**
 * A small stock shadcn/ui app with three pages: the same components a real project has,
 * untouched. Whatever `data-design` wraps it decides how it looks; the layout is the one the site
 * picked for that design. Buttons press, pages change with a transition, and the main action
 * spins, lands and sends a toast, all on the design's own motion.
 */
export function DemoApp({
  design,
  layout,
  static: still = false,
}: {
  design: string;
  layout?: DemoLayout;
  /** For thumbnails: no entrance animations, nothing to click. */
  static?: boolean;
}) {
  const kind = layout ?? layoutOf(design);
  const preset = getDesign(design)?.motion.preset ?? "lively";
  const [page, setPage] = useState<Page>("overview");
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify = useCallback((text: string) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text });
    timer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const Shell = (!layout && OWN_SHELLS[design]) || SHELLS[kind];
  return (
    <NotifyProvider value={notify}>
      <div
        data-motion={preset}
        data-layout={kind}
        data-still={still || undefined}
        className={cn(
          "@container relative overflow-hidden bg-background text-foreground",
          // Shorter pages keep the frame's height, so the page around it doesn't jump.
          !still && "min-h-[34rem]",
        )}
      >
        <Shell page={page} onPage={setPage} />
        {toast ? (
          <div
            key={toast.id}
            role="status"
            className="drape-toast absolute right-3 bottom-3 z-20 flex items-center gap-2 rounded-[var(--radius)] border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg"
          >
            <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-3" />
            </span>
            {toast.text}
          </div>
        ) : null}
      </div>
    </NotifyProvider>
  );
}

/** The page body, replayed with the layout's transition each time the page changes. */
function Body({
  page,
  className,
  children,
}: {
  page: Page;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div key={page} className={cn("drape-page", className)}>
      {children}
    </div>
  );
}

const pageTitle = (p: Page) => PAGES.find((x) => x.key === p)?.label ?? "";

/* ================================================================ topbar */

function Topbar({ page, onPage }: ShellProps) {
  return (
    <>
      <header className="flex items-center gap-3 border-b px-4 py-2.5">
        <span className="font-heading text-base font-semibold">Acme</span>
        <Nav page={page} onPage={onPage} className="ml-2 hidden @lg:flex" />
        <div className="relative ml-auto hidden max-w-44 flex-1 @3xl:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search" placeholder="Search" className="h-8 pl-8! text-sm" />
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          className="ml-auto @3xl:ml-0"
        >
          <Bell />
        </Button>
        <Avatar size="sm">
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
      </header>
      <Nav page={page} onPage={onPage} className="mx-4 mt-3 @lg:hidden" />
      <Body page={page} className="grid gap-4 p-4">
        {page === "overview" ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-heading text-2xl font-semibold">Good morning, Ada</h3>
                <p className="text-sm text-muted-foreground">Here's how the week is going.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="drape-press">
                  Export
                </Button>
                <ActionButton toast="Report created" done="Created">
                  New report <ArrowUpRight data-icon="inline-end" />
                </ActionButton>
              </div>
            </div>
            <div className="grid gap-3 @xl:grid-cols-3">
              {stats.slice(0, 3).map((s, i) => (
                <Card key={s.label} size="sm" className="drape-enter drape-hover" style={at(i)}>
                  <CardHeader>
                    <CardDescription>{s.label}</CardDescription>
                    <CardTitle className="text-2xl">{s.value}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex items-center gap-3">
                    <Badge variant={s.delta.startsWith("+") ? "default" : "secondary"}>
                      {s.delta}
                    </Badge>
                    <Progress value={s.progress} className="flex-1" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid gap-3 @3xl:grid-cols-[1.4fr_1fr]">
              <Card className="drape-enter" style={at(3)}>
                <CardHeader>
                  <CardTitle>Sales</CardTitle>
                  <CardDescription>Last 8 weeks</CardDescription>
                </CardHeader>
                <CardContent>
                  <Bars />
                </CardContent>
              </Card>
              <Card className="drape-enter" style={at(4)}>
                <CardHeader>
                  <CardTitle>Recent activity</CardTitle>
                  <CardDescription>Today</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2.5 text-sm">
                  {activity.map((a) => (
                    <div key={a.time} className="flex gap-3">
                      <span className="w-10 shrink-0 text-muted-foreground tabular-nums">
                        {a.time}
                      </span>
                      {a.text}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </>
        ) : page === "customers" ? (
          <Card className="drape-enter">
            <CardHeader>
              <CardTitle>Customers</CardTitle>
              <CardDescription>{customers.length} accounts this month</CardDescription>
            </CardHeader>
            <CardContent>
              <CustomerRows />
            </CardContent>
          </Card>
        ) : (
          <SettingsCards />
        )}
      </Body>
    </>
  );
}

function SettingsCards() {
  return (
    <div className="grid gap-3 @3xl:grid-cols-2">
      <Card className="drape-enter" style={at(0)}>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Choose what reaches you.</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsFields />
        </CardContent>
        <CardFooter>
          <ActionButton variant="secondary" className="w-full" toast="Settings saved" done="Saved">
            Save
          </ActionButton>
        </CardFooter>
      </Card>
      <Card className="drape-enter" style={at(1)}>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Team · 12 of 20 seats</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Progress value={60} />
          <p className="text-sm text-muted-foreground">Renews on 1 March.</p>
        </CardContent>
        <CardFooter className="gap-2">
          <Button variant="outline" className="drape-press">
            Manage
          </Button>
          <ActionButton toast="Upgraded to Business" done="Upgraded">
            Upgrade
          </ActionButton>
        </CardFooter>
      </Card>
    </div>
  );
}

/* =============================================================== sidebar */

function Sidebar({ page, onPage }: ShellProps) {
  return (
    <div className="grid @2xl:grid-cols-[11rem_1fr]">
      <aside className="flex items-center gap-3 border-b bg-muted/40 px-3 py-2.5 @2xl:flex-col @2xl:items-stretch @2xl:border-r @2xl:border-b-0 @2xl:py-4">
        <span className="flex items-center gap-2 px-1 font-heading text-base font-semibold @2xl:mb-4">
          <span className="grid size-6 place-items-center rounded-[min(var(--radius),8px)] bg-primary text-primary-foreground">
            <Command className="size-3.5" />
          </span>
          Acme
        </span>
        <Nav page={page} onPage={onPage} vertical className="hidden @2xl:flex" />
        <Nav page={page} onPage={onPage} className="ml-auto @2xl:hidden" />
        <div className="mt-auto hidden rounded-[var(--radius)] border bg-background p-3 text-xs @2xl:block">
          <p className="font-medium">Trial ends in 4 days</p>
          <ActionButton size="sm" className="mt-2 w-full" toast="Upgraded to Pro" done="Upgraded">
            <Sparkles /> Upgrade
          </ActionButton>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center gap-3 border-b px-4 py-2.5">
          <span key={page} className="drape-swap font-heading text-base font-semibold">
            {pageTitle(page)}
          </span>
          <div className="relative ml-auto hidden max-w-44 flex-1 @3xl:block">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Search" placeholder="Search ⌘K" className="h-8 pl-8! text-sm" />
          </div>
          <Avatar size="sm" className="ml-auto @3xl:ml-0">
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
        </header>
        <Body page={page} className="grid gap-3 p-4">
          {page === "overview" ? (
            <>
              <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
                {stats.map((s, i) => (
                  <div
                    key={s.label}
                    className="drape-enter drape-hover rounded-[var(--radius)] border bg-card p-3"
                    style={at(i)}
                  >
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="mt-1 font-heading text-xl font-semibold tabular-nums">
                      {s.value}
                    </p>
                    <p
                      className={cn(
                        "text-xs tabular-nums",
                        s.delta.startsWith("+") ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {s.delta}
                    </p>
                  </div>
                ))}
              </div>
              <Card className="drape-enter" style={at(4)}>
                <CardHeader className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>Monthly recurring revenue</CardTitle>
                    <CardDescription>Last 12 months</CardDescription>
                  </div>
                  <ActionButton variant="outline" size="sm" toast="Export ready" done="Ready">
                    <Download /> Export
                  </ActionButton>
                </CardHeader>
                <CardContent>
                  <LineChart />
                </CardContent>
              </Card>
            </>
          ) : page === "customers" ? (
            <div className="drape-enter rounded-[var(--radius)] border bg-card px-4 py-1">
              <CustomerRows dense />
            </div>
          ) : (
            <SettingsCards />
          )}
        </Body>
      </div>
    </div>
  );
}

/* ================================================================= bento */

function Bento({ page, onPage }: ShellProps) {
  return (
    <>
      <header className="flex items-center gap-3 px-4 pt-4">
        <span className="font-heading text-lg font-bold">acme.</span>
        <Nav
          page={page}
          onPage={onPage}
          className="ml-auto rounded-full [&_.drape-indicator]:rounded-full"
        />
        <Avatar size="sm" className="hidden @md:flex">
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
      </header>
      <Body page={page} className="p-4">
        {page === "overview" ? (
          <div className="grid auto-rows-[minmax(7rem,auto)] gap-3 @xl:grid-cols-4">
            <Card className="drape-enter drape-hover @xl:col-span-2 @xl:row-span-2" style={at(0)}>
              <CardHeader>
                <CardDescription>Sales this quarter</CardDescription>
                <CardTitle className="font-heading text-3xl">$148,920</CardTitle>
              </CardHeader>
              <CardContent className="mt-auto">
                <Bars className="h-36" />
              </CardContent>
            </Card>
            <div
              className="drape-enter drape-hover flex flex-col justify-between rounded-[var(--radius)] bg-primary p-4 text-primary-foreground @xl:col-span-2"
              style={at(1)}
            >
              <p className="text-sm opacity-80">Revenue this week</p>
              <div className="flex items-end justify-between gap-3">
                <p className="font-heading text-4xl font-bold tabular-nums">$48,210</p>
                <ActionButton variant="secondary" size="sm" toast="Report created" done="Sent">
                  Share
                </ActionButton>
              </div>
            </div>
            <Card className="drape-enter drape-hover items-center justify-center" style={at(2)}>
              <Ring value={81} label="81%" />
              <CardDescription>Goal reached</CardDescription>
            </Card>
            <Card className="drape-enter drape-hover justify-between" style={at(3)}>
              <CardHeader>
                <CardDescription>Active users</CardDescription>
                <CardTitle className="text-2xl tabular-nums">3,842</CardTitle>
              </CardHeader>
              <CardContent className="flex -space-x-2">
                {customers.slice(0, 4).map((c) => (
                  <Avatar key={c.email} size="sm" className="ring-2 ring-card">
                    <AvatarFallback>{initials(c.name)}</AvatarFallback>
                  </Avatar>
                ))}
              </CardContent>
            </Card>
            <Card className="drape-enter @xl:col-span-4" style={at(4)}>
              <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                {activity.map((a) => (
                  <span key={a.time} className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {a.text}
                  </span>
                ))}
              </CardContent>
            </Card>
          </div>
        ) : page === "customers" ? (
          <div className="grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-3">
            {customers.map((c, i) => (
              <Card key={c.email} size="sm" className="drape-enter drape-hover" style={at(i)}>
                <CardContent className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{initials(c.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.plan} · {c.mrr}/mo
                    </p>
                  </div>
                  <Badge variant={c.status === "Active" ? "default" : "secondary"}>
                    {c.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <SettingsCards />
        )}
      </Body>
    </>
  );
}

/* ============================================================= editorial */

function Editorial({
  page,
  onPage,
  settings: Settings,
}: ShellProps & { settings?: () => ReactNode }) {
  return (
    <div className="px-5 pt-4 pb-6 @2xl:px-8">
      <div className="flex items-center justify-between border-b pb-2 text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
        <span>Vol. 12 · Week 32</span>
        <span className="hidden @md:inline">Acme quarterly</span>
        <span>Tuesday</span>
      </div>
      <p className="mt-4 text-center font-heading text-4xl font-semibold tracking-tight @2xl:text-5xl">
        The Acme Review
      </p>
      <div className="mt-3 flex justify-center border-y">
        <Nav page={page} onPage={onPage} variant="underline" />
      </div>
      <Body page={page} className="mt-6">
        {page === "overview" ? (
          <div className="grid gap-6 @2xl:grid-cols-[1.6fr_1fr]">
            <article className="drape-enter" style={at(0)}>
              <p className="text-[11px] tracking-[0.14em] text-primary uppercase">This week</p>
              <h3 className="mt-2 font-heading text-3xl leading-tight font-semibold">
                Revenue rose 12.4%, the best week since spring.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Team plans did most of the work: three upgrades on Monday alone, and churn fell for
                a fourth week running.
              </p>
              <figure className="mt-5">
                <LineChart area={false} className="h-28" />
                <figcaption className="mt-2 border-t pt-2 text-xs text-muted-foreground italic">
                  Fig. 1 — Monthly recurring revenue, last twelve months.
                </figcaption>
              </figure>
              <div className="mt-5 flex gap-2">
                <ActionButton toast="Saved to reading list" done="Saved">
                  Read the report
                </ActionButton>
                <Button variant="ghost" className="drape-press">
                  Subscribe
                </Button>
              </div>
            </article>
            <aside className="grid content-start gap-0 @2xl:border-l @2xl:pl-6">
              {stats.map((s, i) => (
                <div
                  key={s.label}
                  className="drape-enter border-b py-3 last:border-0"
                  style={at(i + 1)}
                >
                  <p className="text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                    {s.label}
                  </p>
                  <p className="mt-1 font-heading text-3xl font-semibold tabular-nums">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.delta} on last week</p>
                </div>
              ))}
            </aside>
          </div>
        ) : page === "customers" ? (
          <div className="drape-enter">
            <h3 className="font-heading text-2xl font-semibold">Who reads us</h3>
            <p className="mb-3 text-sm text-muted-foreground italic">
              Our five most recent accounts.
            </p>
            <CustomerRows />
          </div>
        ) : Settings ? (
          <Settings />
        ) : (
          <div className="drape-enter mx-auto max-w-md">
            <h3 className="font-heading text-2xl font-semibold">Your subscription</h3>
            <p className="mb-4 text-sm text-muted-foreground italic">How we keep in touch.</p>
            <SettingsFields />
            <ActionButton className="mt-5" toast="Preferences saved" done="Saved">
              Save preferences
            </ActionButton>
          </div>
        )}
      </Body>
    </div>
  );
}

/* ============================================================== terminal */

const TERM_TABS: Array<{ key: Page; n: number }> = [
  { key: "overview", n: 1 },
  { key: "customers", n: 2 },
  { key: "settings", n: 3 },
];

function Terminal({ page, onPage }: ShellProps) {
  return (
    <div className="font-mono text-xs">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-3 py-2">
        <span className="text-primary">acme@prod</span>
        <span className="text-muted-foreground">~/dashboard $</span>
        <nav className="flex gap-1">
          {TERM_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onPage(t.key)}
              aria-current={t.key === page ? "page" : undefined}
              className={cn(
                "drape-press px-1.5 py-0.5 transition-colors",
                t.key === page
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              [{t.n}] {t.key}
            </button>
          ))}
        </nav>
        <span className="ml-auto hidden text-muted-foreground @xl:inline">
          <span className="drape-blink text-primary">●</span> live · 12:04:31 UTC
        </span>
      </header>
      <Body page={page} className="p-3">
        {page === "overview" ? (
          <div className="grid gap-3 @2xl:grid-cols-[1fr_1.4fr]">
            <section className="drape-enter border p-3" style={at(0)}>
              <p className="mb-2 text-muted-foreground">## metrics</p>
              {stats.map((s) => (
                <div key={s.label} className="flex justify-between gap-3 py-0.5">
                  <span className="text-muted-foreground">
                    {s.label.toLowerCase().replace(" ", "_")}
                  </span>
                  <span className="tabular-nums">
                    {s.value}{" "}
                    <span className={s.delta.startsWith("+") ? "text-primary" : "text-destructive"}>
                      {s.delta}
                    </span>
                  </span>
                </div>
              ))}
              <ActionButton
                size="sm"
                className="mt-3 w-full rounded-none"
                toast="report.pdf written"
                done="ok"
              >
                $ run report
              </ActionButton>
            </section>
            <section className="drape-enter border p-3" style={at(1)}>
              <p className="mb-2 text-muted-foreground">## revenue, 8w</p>
              <Bars className="h-24 [&>div]:rounded-none" />
            </section>
            <section className="drape-enter border p-3 @2xl:col-span-2" style={at(2)}>
              <p className="mb-2 text-muted-foreground">## log</p>
              {activity.map((a, i) => (
                <p key={a.time} className="drape-enter py-0.5" style={at(i + 3)}>
                  <span className="text-muted-foreground">[{a.time}]</span>{" "}
                  <span className="text-primary">info</span> {a.text.toLowerCase()}
                </p>
              ))}
            </section>
          </div>
        ) : page === "customers" ? (
          <section className="drape-enter border px-3 py-1">
            <CustomerRows dense mono />
          </section>
        ) : (
          <section className="drape-enter max-w-md border p-3">
            <p className="mb-3 text-muted-foreground">## config</p>
            <SettingsFields />
            <ActionButton size="sm" className="mt-4 rounded-none" toast="config written" done="ok">
              :w save
            </ActionButton>
          </section>
        )}
      </Body>
    </div>
  );
}

/** Designs that have been redone from a reference get a preview of their own. */
const OWN_SHELLS: Record<string, (p: ShellProps) => ReactNode> = {
  ledger: LedgerShell,
  dusk: DuskShell,
  nightshift: NightshiftShell,
  notebook: (p) => <Editorial {...p} settings={NotebookSettings} />,
  paper: (p) => <Editorial {...p} settings={PaperSettings} />,
  terminal: TerminalShell,
  harbor: HarborShell,
  slate: SlateShell,
  citrus: CitrusShell,
  meadow: MeadowShell,
  sorbet: SorbetShell,
  blockprint: BlockprintShell,
  frost: FrostShell,
  tidepool: TidepoolShell,
  sundown: SundownShell,
  gauge: GaugeShell,
  ribbon: RibbonShell,
  broadsheet: BroadsheetShell,
  sprout: SproutShell,
  strata: StrataShell,
  kern: KernShell,
  lattice: LatticeShell,
  orbit: OrbitShell,
  parcel: ParcelShell,
  viaduct: ViaductShell,
  folio: FolioShell,
  dewpoint: DewpointShell,
  potluck: PotluckShell,
  marginalia: MarginaliaShell,
  splitflap: SplitflapShell,
  larch: LarchShell,
  chorus: ChorusShell,
  murmur: MurmurShell,
  gouache: GouacheShell,
  bezier: BezierShell,
  brass: BrassShell,
  voltage: VoltageShell,
  cassette: CassetteShell,
  docket: DocketShell,
  dispatch: DispatchShell,
  rolodex: RolodexShell,
  roster: RosterShell,
  tumbler: TumblerShell,
  scatter: ScatterShell,
  joinery: JoineryShell,
  tally: TallyShell,
  rsvp: RsvpShell,
  fernleaf: FernleafShell,
  chime: ChimeShell,
  fieldbook: FieldbookShell,
  atlas: AtlasShell,
  pocket: PocketShell,
  marquee: MarqueeShell,
  isle: IsleShell,
  latch: LatchShell,
  parley: ParleyShell,
  hopper: HopperShell,
  waypoint: WaypointShell,
  remark: RemarkShell,
  courier: CourierShell,
  darkroom: DarkroomShell,
  almanac: AlmanacShell,
  versus: VersusShell,
  lanyard: LanyardShell,
  billfold: BillfoldShell,
  lodge: LodgeShell,
  guild: GuildShell,
  postmark: PostmarkShell,
  riddle: RiddleShell,
  prism: PrismShell,
  matinee: MatineeShell,
  abode: AbodeShell,
  podium: PodiumShell,
  trellis: TrellisShell,
  beacon: BeaconShell,
  basket: BasketShell,
  larder: LarderShell,
  quire: QuireShell,
  exhale: ExhaleShell,
  cue: CueShell,
  terrarium: TerrariumShell,
  trailhead: TrailheadShell,
  switchboard: SwitchboardShell,
  wavelength: WavelengthShell,
  relay: RelayShell,
  gavel: GavelShell,
  swatch: SwatchShell,
  fixture: FixtureShell,
  splice: SpliceShell,
  lineup: LineupShell,
};

const SHELLS: Record<DemoLayout, (p: ShellProps) => ReactNode> = {
  topbar: Topbar,
  sidebar: Sidebar,
  bento: Bento,
  editorial: Editorial,
  terminal: Terminal,
};
