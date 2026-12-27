import {
    BOX_INDICES,
    BUTTON_INDICES,
    CARD_INDICES,
    FEATURES,
    NAV_LINKS,
    PRICING_TIERS,
    SOCIAL_PROOF_NAMES,
    STATS
} from "../data";
import { Avatar, AvatarFallback } from "../vendor/shadcn/avatar";
import { Badge } from "../vendor/shadcn/badge";
import { Button } from "../vendor/shadcn/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle
} from "../vendor/shadcn/card";
import { Input } from "../vendor/shadcn/input";
import { Separator } from "../vendor/shadcn/separator";

function initials(name: string) {
    return name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2);
}

export function LandingPage() {
    return (
        <div className="bg-background text-foreground min-h-screen">
            {/* Header */}
            <header className="border-b border-border px-6 py-4">
                <div className="mx-auto flex max-w-[1200px] items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Badge variant="outline">UI</Badge>
                        <span className="text-lg font-bold">Acme Design</span>
                    </div>
                    <nav className="flex items-center gap-6">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="text-sm text-muted-foreground hover:text-foreground"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <Button size="sm" variant="ghost">
                            Sign in
                        </Button>
                        <Button size="sm" variant="default">
                            Get started
                        </Button>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="mx-auto max-w-[1200px] px-6 py-20">
                <div className="flex flex-col items-center gap-6 text-center">
                    <Badge variant="secondary">New v2.0 Benchmark Release</Badge>
                    <h1 className="max-w-[760px] text-5xl font-bold tracking-tight">
                        Build fast, accessible interfaces without runtime CSS overhead
                    </h1>
                    <p className="max-w-[620px] text-lg text-muted-foreground">
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </p>
                    <div className="flex items-center gap-4">
                        <Button size="lg" variant="default">
                            Start building
                        </Button>
                        <Button size="lg" variant="outline">
                            Read the docs
                        </Button>
                    </div>
                    <div className="flex items-center gap-3 pt-4">
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <Avatar key={name} className="size-8">
                                <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
                            </Avatar>
                        ))}
                        <span className="text-sm text-muted-foreground">
                            Trusted by engineering teams worldwide
                        </span>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="border-y border-border bg-muted/40 px-6 py-12">
                <div className="mx-auto grid max-w-[1200px] grid-cols-4 gap-6">
                    {STATS.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl border border-border bg-card p-5"
                        >
                            <p className="text-xs font-semibold text-muted-foreground">
                                {stat.label}
                            </p>
                            <h3 className="mt-1 text-2xl font-bold">{stat.value}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">{stat.detail}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section id="features" className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="mb-8 flex flex-col items-start gap-2">
                    <Badge variant="secondary">Features</Badge>
                    <h2 className="text-2xl font-bold">Engineered for server-side performance</h2>
                    <p className="text-muted-foreground">
                        Every primitive compiles to clean semantic markup and static styles.
                    </p>
                </div>
                <div className="grid grid-cols-3 gap-6">
                    {FEATURES.map((feature) => (
                        <Card key={feature.title}>
                            <CardHeader>
                                <Badge variant="outline" className="w-fit">
                                    {feature.tag}
                                </Badge>
                                <CardTitle>{feature.title}</CardTitle>
                                <CardDescription>{feature.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Separator />
                            </CardContent>
                            <CardFooter>
                                <Button size="sm" variant="ghost">
                                    Learn more
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="mb-10 flex flex-col items-center gap-2 text-center">
                    <Badge variant="secondary">Pricing</Badge>
                    <h2 className="text-2xl font-bold">Simple, transparent plans</h2>
                    <p className="text-muted-foreground">
                        Start free and scale when your team grows.
                    </p>
                </div>
                <div className="grid grid-cols-3 gap-6">
                    {PRICING_TIERS.map((tier) => (
                        <Card
                            key={tier.name}
                            className={tier.featured ? "shadow-md border-transparent" : ""}
                        >
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle>{tier.name}</CardTitle>
                                    <Badge variant={tier.featured ? "default" : "outline"}>
                                        {tier.badge}
                                    </Badge>
                                </div>
                                <h3 className="text-3xl font-bold">{tier.price}</h3>
                                <CardDescription>{tier.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Separator />
                                <div className="flex flex-col gap-2 pt-2">
                                    {tier.perks.map((perk) => (
                                        <p key={perk} className="text-sm text-muted-foreground">
                                            • {perk}
                                        </p>
                                    ))}
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button
                                    size="default"
                                    variant={tier.featured ? "default" : "outline"}
                                    className="w-full"
                                >
                                    {tier.cta}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Waitlist CTA */}
            <section className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="rounded-xl border border-border bg-card p-10 text-center">
                    <div className="flex flex-col items-center gap-4">
                        <h2 className="text-2xl font-bold">Stay in the loop</h2>
                        <p className="max-w-[500px] text-muted-foreground">
                            Get updates when new components and benchmark reports land.
                        </p>
                        <div className="flex w-full max-w-[420px] items-center gap-3">
                            <Input placeholder="you@company.com" type="email" className="flex-1" />
                            <Button variant="default">Subscribe</Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="mx-auto max-w-[1200px] px-6 py-8">
                <Separator />
                <div className="flex items-center justify-between pt-6">
                    <p className="text-sm text-muted-foreground">
                        © 2026 Acme Design. Internal SSR benchmark fixture.
                    </p>
                    <div className="flex items-center gap-4">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="text-sm text-muted-foreground hover:text-foreground"
                            >
                                {item.label}
                            </a>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}

function StyledBoxItem({ index }: { index: number }) {
    switch (index % 10) {
        case 0:
            return <div className="rounded-lg border border-border bg-card p-4 text-sm font-medium text-foreground">Item {index}</div>;
        case 1:
            return <div className="rounded border border-border bg-muted/40 p-3 text-xs font-normal text-muted-foreground">Item {index}</div>;
        case 2:
            return <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-5 text-base font-semibold text-blue-600">Item {index}</div>;
        case 3:
            return <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-4 text-sm font-bold text-purple-600">Item {index}</div>;
        case 4:
            return <div className="rounded-md border border-border bg-muted p-2 text-xs font-medium text-foreground">Item {index}</div>;
        case 5:
            return <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-semibold text-green-600">Item {index}</div>;
        case 6:
            return <div className="rounded-full border border-amber-500/30 bg-amber-500/10 px-5 py-2 text-xs font-bold text-amber-600">Item {index}</div>;
        case 7:
            return <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-600">Item {index}</div>;
        case 8:
            return <div className="rounded border border-sky-500/30 bg-sky-500/10 px-3 py-4 text-base font-normal text-sky-600">Item {index}</div>;
        default:
            return <div className="m-1 rounded-lg border border-border bg-card p-3 text-sm font-semibold text-muted-foreground">Item {index}</div>;
    }
}

export function Boxes1000() {
    return (
        <div className="grid grid-cols-4 gap-3 p-4">
            {BOX_INDICES.map((i) => (
                <StyledBoxItem key={i} index={i} />
            ))}
        </div>
    );
}

function StyledButtonItem({ index }: { index: number }) {
    switch (index % 5) {
        case 0:
            return <Button variant="default" size="sm">Action {index}</Button>;
        case 1:
            return <Button variant="secondary" size="default">Action {index}</Button>;
        case 2:
            return <Button variant="outline" size="sm">Action {index}</Button>;
        case 3:
            return <Button variant="ghost" size="default">Action {index}</Button>;
        default:
            return <Button variant="default" size="lg">Action {index}</Button>;
    }
}

export function Buttons1000() {
    return (
        <div className="flex flex-wrap gap-2 p-4">
            {BUTTON_INDICES.map((i) => (
                <StyledButtonItem key={i} index={i} />
            ))}
        </div>
    );
}

export function Cards200() {
    return (
        <div className="grid grid-cols-4 gap-4 p-4">
            {CARD_INDICES.map((i) => (
                <Card key={i} className={i % 2 === 0 ? "py-4" : "py-4 shadow-md border-transparent"}>
                    <CardHeader className="px-4">
                        <Badge variant="outline" className="w-fit">
                            Tag {i % 5}
                        </Badge>
                        <CardTitle>Card {i}</CardTitle>
                        <CardDescription>Summary description for item {i}.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-4">
                        <p className="text-sm text-muted-foreground">
                            Detailed body copy for benchmark card number {i}.
                        </p>
                    </CardContent>
                    <CardFooter className="px-4">
                        <Button size="sm" variant={i % 2 === 0 ? "default" : "outline"}>
                            Open
                        </Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}
