import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const stats = [
  { label: "Revenue", value: "$48,210", delta: "+12.4%", progress: 72 },
  { label: "Active users", value: "3,842", delta: "+5.1%", progress: 58 },
  { label: "Conversion", value: "4.7%", delta: "+0.6%", progress: 47 },
  { label: "Churn", value: "1.9%", delta: "-0.3%", progress: 19 },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
const series = [
  [40, 52, 48, 61, 70, 66, 78, 84],
  [22, 28, 35, 31, 38, 44, 41, 49],
  [12, 15, 14, 19, 22, 21, 26, 30],
];
const seriesNames = ["Subscriptions", "One-off", "Services"];

const orders = [
  { id: "#3210", customer: "Ada Lovelace", status: "Paid", amount: "$1,240.00" },
  { id: "#3209", customer: "Alan Turing", status: "Pending", amount: "$320.50" },
  { id: "#3208", customer: "Grace Hopper", status: "Paid", amount: "$89.00" },
  { id: "#3207", customer: "Katherine Johnson", status: "Refunded", amount: "$450.00" },
];

const team = [
  { name: "Ada Lovelace", email: "ada@acme.dev", role: "Owner" },
  { name: "Linus Pauling", email: "linus@acme.dev", role: "Editor" },
  { name: "Mae Jemison", email: "mae@acme.dev", role: "Viewer" },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    note: "For trying things out",
    features: ["3 projects", "Community support"],
  },
  {
    name: "Pro",
    price: "$24",
    note: "For growing teams",
    features: ["Unlimited projects", "Priority support", "Custom domains"],
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    note: "For large companies",
    features: ["SSO and audit logs", "A dedicated manager"],
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

/** Every element that fades in gets its place in the stagger. */
const enter = (index: number, className = "") => ({
  className: `drape-enter ${className}`.trim(),
  style: { "--drape-index": index } as React.CSSProperties,
});

export default function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
          <span className="font-heading text-lg font-semibold">Acme</span>
          <nav className="flex gap-4 text-sm text-muted-foreground">
            <span className="text-foreground">Overview</span>
            <span>Customers</span>
            <span>Products</span>
            <span>Settings</span>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Input placeholder="Search…" className="hidden w-56 sm:block" />
            <Avatar>
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8">
        <section {...enter(0, "flex flex-wrap items-end justify-between gap-4")}>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Good morning, Ada</h1>
            <p className="mt-1 text-muted-foreground">Here's how Acme is doing this month.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="drape-press">
              Export
            </Button>
            <Button className="drape-press">New report</Button>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Card key={s.label} {...enter(i + 1)}>
              <CardHeader>
                <CardDescription>{s.label}</CardDescription>
                <CardTitle className="text-2xl">{s.value}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Badge variant={s.delta.startsWith("+") ? "default" : "secondary"}>{s.delta}</Badge>
                <Progress value={s.progress} />
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <Card {...enter(5, "lg:col-span-2")}>
            <CardHeader>
              <CardTitle>Revenue by month</CardTitle>
              <CardDescription>Three revenue streams, January to August.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex h-48 items-end gap-3">
                {months.map((m, i) => (
                  <div key={m} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-40 w-full items-end justify-center gap-1">
                      {series.map((values, s) => (
                        <div
                          key={seriesNames[s]}
                          className="w-full rounded-t-sm"
                          style={{
                            height: `${values[i]}%`,
                            background: `var(--chart-${s + 1})`,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">{m}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-4 text-sm text-muted-foreground">
                {seriesNames.map((name, s) => (
                  <span key={name} className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: `var(--chart-${s + 1})` }}
                    />
                    {name}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card {...enter(6)}>
            <CardHeader>
              <CardTitle>Invite your team</CardTitle>
              <CardDescription>Teammates can edit reports and ship them.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <div className="flex gap-2">
                  <Input id="email" placeholder="name@company.com" />
                  <Button className="drape-press">Invite</Button>
                </div>
              </div>
              <Separator />
              {team.map((m) => (
                <div key={m.email} className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{initials(m.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{m.email}</p>
                  </div>
                  <Badge variant="outline">{m.role}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <Card {...enter(7, "lg:col-span-2")}>
            <CardHeader>
              <CardTitle>Recent orders</CardTitle>
              <CardDescription>The last four orders across all stores.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono">{o.id}</TableCell>
                      <TableCell>{o.customer}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            o.status === "Paid"
                              ? "default"
                              : o.status === "Refunded"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {o.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{o.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card {...enter(8)}>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Choose what reaches your inbox.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Label className="flex items-center justify-between gap-4 font-normal">
                Weekly summary <Switch defaultChecked />
              </Label>
              <Label className="flex items-center justify-between gap-4 font-normal">
                New orders <Switch defaultChecked />
              </Label>
              <Label className="flex items-center justify-between gap-4 font-normal">
                Product news <Switch />
              </Label>
              <Separator />
              <div className="flex flex-col gap-2">
                <Label>Daily email limit</Label>
                <Slider defaultValue={[40]} />
              </div>
              <Label className="flex items-center gap-2 font-normal">
                <Checkbox defaultChecked /> Send me a copy
              </Label>
            </CardContent>
          </Card>
        </section>

        <Alert {...enter(9)}>
          <AlertTitle>Your trial ends in 5 days</AlertTitle>
          <AlertDescription>Pick a plan to keep your reports and team.</AlertDescription>
        </Alert>

        <section className="grid gap-4 md:grid-cols-3">
          {plans.map((p, i) => (
            <Card key={p.name} {...enter(10 + i, p.featured ? "ring-2 ring-primary" : "")}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{p.name}</CardTitle>
                  {p.featured ? <Badge>Popular</Badge> : null}
                </div>
                <CardDescription>{p.note}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="text-3xl font-semibold">
                  {p.price}
                  {p.price.startsWith("$") ? (
                    <span className="text-sm font-normal text-muted-foreground"> /month</span>
                  ) : null}
                </p>
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {p.features.map((f) => (
                    <li key={f}>✓ {f}</li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full drape-press" variant={p.featured ? "default" : "outline"}>
                  {p.featured ? "Upgrade" : "Choose"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </section>

        <Card {...enter(13)}>
          <CardHeader>
            <CardTitle>Send feedback</CardTitle>
            <CardDescription>Tell us what to build next.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="idea">
              <TabsList>
                <TabsTrigger value="idea">Idea</TabsTrigger>
                <TabsTrigger value="bug">Bug</TabsTrigger>
                <TabsTrigger value="other">Other</TabsTrigger>
              </TabsList>
              <TabsContent value="idea" className="mt-4 flex flex-col gap-3">
                <Textarea placeholder="I'd love a way to…" />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost">Cancel</Button>
                  <Button className="drape-press">Send</Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
