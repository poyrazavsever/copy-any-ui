import { ArrowUpRight, Bell, Search } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const stats = [
  { label: "Revenue", value: "$48,210", delta: "+12.4%", progress: 72 },
  { label: "Active users", value: "3,842", delta: "+5.1%", progress: 58 },
  { label: "Churn", value: "1.9%", delta: "-0.3%", progress: 19 },
];

const bars = [40, 52, 48, 61, 70, 66, 78, 84];

/**
 * A small stock shadcn/ui app: the same components a real project has, untouched. Whatever
 * `data-design` wraps it decides how it looks.
 */
export function DemoApp({ compact = false }: { compact?: boolean }) {
  return (
    <div className="bg-background text-foreground">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <span className="font-heading text-base font-semibold">Acme</span>
        <div className="relative ml-auto hidden max-w-48 flex-1 sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search" placeholder="Search" className="h-8 pl-8! text-sm" />
        </div>
        <Button variant="ghost" size="icon" aria-label="Notifications" className="sm:ml-0 ml-auto">
          <Bell />
        </Button>
        <Avatar size="sm">
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
      </div>

      <div className="grid gap-4 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-heading text-2xl font-semibold">Good morning, Ada</h3>
            <p className="text-sm text-muted-foreground">Here's how the week is going.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="drape-press">
              Export
            </Button>
            <Button className="drape-press">
              New report <ArrowUpRight data-icon="inline-end" />
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {stats.map((s, i) => (
            <Card
              key={s.label}
              size="sm"
              className="drape-enter drape-hover"
              style={{ "--drape-index": i } as React.CSSProperties}
            >
              <CardHeader>
                <CardDescription>{s.label}</CardDescription>
                <CardTitle className="text-2xl">{s.value}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-3">
                <Badge variant={s.delta.startsWith("+") ? "default" : "secondary"}>{s.delta}</Badge>
                <Progress value={s.progress} className="flex-1" />
              </CardContent>
            </Card>
          ))}
        </div>

        {compact ? null : (
          <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Sales</CardTitle>
                <CardDescription>Last 8 weeks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex h-32 items-end gap-2" aria-hidden>
                  {bars.map((h, i) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of bars
                      key={i}
                      className="flex-1 rounded-t-md bg-chart-1"
                      style={{ height: `${h}%`, opacity: 0.45 + i * 0.07 }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Choose what reaches you.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm">
                <Tabs defaultValue="email">
                  <TabsList>
                    <TabsTrigger value="email">Email</TabsTrigger>
                    <TabsTrigger value="push">Push</TabsTrigger>
                  </TabsList>
                  <TabsContent value="email" className="mt-3 grid gap-3">
                    <Label className="justify-between font-normal">
                      Weekly summary <Switch defaultChecked />
                    </Label>
                    <Label className="justify-between font-normal">
                      Product news <Switch />
                    </Label>
                  </TabsContent>
                  <TabsContent value="push" className="mt-3 grid gap-3">
                    <Label className="justify-between font-normal">
                      New orders <Switch defaultChecked />
                    </Label>
                  </TabsContent>
                </Tabs>
                <Label className="font-normal">
                  <Checkbox defaultChecked /> Send me a copy
                </Label>
              </CardContent>
              <CardFooter>
                <Button variant="secondary" className="drape-press w-full">
                  Save
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
