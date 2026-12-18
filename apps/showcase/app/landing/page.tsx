import {
  ArrowRight,
  BarChart3,
  Check,
  Lock,
  MessageSquare,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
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
import { Separator } from "@/components/ui/separator";

/**
 * A landing page the way a coding agent writes one on the first try: stock components,
 * centred hero, three feature cards, pricing. It is the "before" in drapeui's demo.
 */

const features = [
  {
    icon: Zap,
    title: "Lightning fast",
    text: "Go from idea to production in minutes, not weeks. No setup, no boilerplate.",
  },
  {
    icon: Workflow,
    title: "Automated workflows",
    text: "Connect your tools and let Flowbase handle the busywork while you focus.",
  },
  {
    icon: BarChart3,
    title: "Real-time insights",
    text: "Track every metric that matters with dashboards that update as you ship.",
  },
  {
    icon: Lock,
    title: "Secure by default",
    text: "SOC 2 ready, with encryption at rest and in transit and fine-grained roles.",
  },
  {
    icon: MessageSquare,
    title: "Built for teams",
    text: "Comment, assign and review together, right where the work happens.",
  },
  {
    icon: Sparkles,
    title: "AI that helps",
    text: "Draft, summarise and fix with an assistant that knows your workspace.",
  },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    note: "For side projects",
    items: ["3 projects", "Basic analytics"],
  },
  {
    name: "Pro",
    price: "$29",
    note: "For growing teams",
    items: ["Unlimited projects", "Advanced analytics", "Priority support"],
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    note: "For large companies",
    items: ["SSO and audit logs", "A dedicated manager"],
  },
];

const quotes = [
  {
    name: "Maya Chen",
    role: "CTO, Northwind",
    text: "Flowbase cut our release time in half. The team actually enjoys shipping now.",
  },
  {
    name: "Leo Martins",
    role: "Founder, Pixelcraft",
    text: "We replaced four tools with one. Setup took an afternoon.",
  },
  {
    name: "Ines Duarte",
    role: "PM, Helio",
    text: "The dashboards alone are worth it. Everyone finally looks at the same numbers.",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

const enter = (index: number, className = "") => ({
  className: `drape-enter ${className}`.trim(),
  style: { "--drape-index": index } as React.CSSProperties,
});

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
          <span className="flex items-center gap-2 font-heading text-lg font-semibold">
            <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
              <Zap className="size-4" />
            </span>
            Flowbase
          </span>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <span>Product</span>
            <span>Features</span>
            <span>Pricing</span>
            <span>Docs</span>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost">Sign in</Button>
            <Button className="drape-press">Get started</Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-16 text-center">
          <div {...enter(0)}>
            <Badge variant="secondary" className="mb-6">
              <Sparkles /> Now with AI workflows
            </Badge>
          </div>
          <h1
            {...enter(
              1,
              "mx-auto max-w-3xl font-heading text-5xl font-bold tracking-tight md:text-6xl",
            )}
          >
            Ship your ideas 10x faster
          </h1>
          <p {...enter(2, "mx-auto mt-6 max-w-xl text-lg text-muted-foreground")}>
            Flowbase is the all-in-one platform to plan, build and launch products. Everything your
            team needs, in one place.
          </p>
          <div {...enter(3, "mt-8 flex justify-center gap-3")}>
            <Button size="lg" className="drape-press">
              Start for free <ArrowRight />
            </Button>
            <Button size="lg" variant="outline" className="drape-press">
              Book a demo
            </Button>
          </div>
          <p {...enter(4, "mt-4 text-sm text-muted-foreground")}>
            No credit card required · Free 14-day trial
          </p>

          <Card {...enter(5, "mx-auto mt-14 max-w-4xl text-left")}>
            <CardHeader>
              <CardTitle>This week</CardTitle>
              <CardDescription>Your team shipped 24 tasks across 3 projects.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              {[
                ["Website redesign", 82],
                ["Mobile app v2", 56],
                ["Billing migration", 31],
              ].map(([name, value]) => (
                <div key={name} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{name}</span>
                    <span className="text-muted-foreground">{value}%</span>
                  </div>
                  <Progress value={Number(value)} className="mt-3" />
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="border-y bg-muted/40">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-6 py-8 text-sm font-semibold text-muted-foreground">
            <span>Trusted by teams at</span>
            {["Northwind", "Pixelcraft", "Helio", "Quanta", "Lumen"].map((n) => (
              <span key={n} className="text-base">
                {n}
              </span>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              Everything you need to ship
            </h2>
            <p className="mt-3 text-muted-foreground">
              Powerful features that help your team move faster.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title}>
                <CardHeader>
                  <span className="mb-2 grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <f.icon className="size-5" />
                  </span>
                  <CardTitle>{f.title}</CardTitle>
                  <CardDescription>{f.text}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="grid gap-6 md:grid-cols-3">
            {quotes.map((q) => (
              <Card key={q.name}>
                <CardContent className="space-y-4">
                  <p>“{q.text}”</p>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{initials(q.name)}</AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <div className="font-medium">{q.name}</div>
                      <div className="text-muted-foreground">{q.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight">Simple pricing</h2>
            <p className="mt-3 text-muted-foreground">Start free. Upgrade when you're ready.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <Card key={p.name} className={p.featured ? "ring-2 ring-primary" : undefined}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{p.name}</CardTitle>
                    {p.featured && <Badge>Popular</Badge>}
                  </div>
                  <CardDescription>{p.note}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="font-heading text-4xl font-bold">
                    {p.price}
                    {p.price.startsWith("$") && (
                      <span className="text-base font-normal text-muted-foreground">/month</span>
                    )}
                  </div>
                  <ul className="space-y-2 text-sm">
                    {p.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="size-4 text-primary" /> {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="drape-press w-full"
                    variant={p.featured ? "default" : "outline"}
                  >
                    {p.featured ? "Start free trial" : "Choose plan"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="font-heading text-2xl">Ready to get started?</CardTitle>
              <CardDescription>
                Join thousands of teams shipping faster with Flowbase.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="mx-auto flex max-w-md gap-2">
                <Input type="email" placeholder="you@company.com" aria-label="Email" />
                <Button className="drape-press">Get started</Button>
              </form>
            </CardContent>
          </Card>
        </section>
      </main>

      <Separator />
      <footer className="mx-auto flex max-w-6xl justify-between px-6 py-8 text-sm text-muted-foreground">
        <span>© 2026 Flowbase, Inc.</span>
        <span>Privacy · Terms · Contact</span>
      </footer>
    </div>
  );
}
