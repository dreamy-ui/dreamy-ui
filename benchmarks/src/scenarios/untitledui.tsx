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
import { Avatar } from "../vendor/untitledui/avatar";
import { Badge } from "../vendor/untitledui/badges";
import { Button } from "../vendor/untitledui/button";
import { Input } from "../vendor/untitledui/input";

function initials(name: string) {
    return name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2);
}

export function LandingPage() {
    return (
        <div className="bg-white text-gray-900 min-h-screen">
            {/* Header */}
            <header className="border-b border-gray-200 px-6 py-4">
                <div className="mx-auto flex max-w-[1200px] items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Badge type="pill-color" color="brand" size="sm">
                            UI
                        </Badge>
                        <span className="text-lg font-bold">Acme Design</span>
                    </div>
                    <nav className="flex items-center gap-6">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="text-sm text-gray-600 hover:text-gray-900"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <Button size="sm" color="tertiary">
                            Sign in
                        </Button>
                        <Button size="sm" color="primary">
                            Get started
                        </Button>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="mx-auto max-w-[1200px] px-6 py-20">
                <div className="flex flex-col items-center gap-6 text-center">
                    <Badge type="pill-color" color="brand" size="md">
                        New v2.0 Benchmark Release
                    </Badge>
                    <h1 className="max-w-[760px] text-5xl font-bold tracking-tight">
                        Build fast, accessible interfaces without runtime CSS overhead
                    </h1>
                    <p className="max-w-[620px] text-lg text-gray-600">
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </p>
                    <div className="flex items-center gap-4">
                        <Button size="lg" color="primary">
                            Start building
                        </Button>
                        <Button size="lg" color="secondary">
                            Read the docs
                        </Button>
                    </div>
                    <div className="flex items-center gap-3 pt-4">
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <Avatar key={name} size="sm" initials={initials(name)} alt={name} />
                        ))}
                        <span className="text-sm text-gray-600">
                            Trusted by engineering teams worldwide
                        </span>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="border-y border-gray-200 bg-gray-50 px-6 py-12">
                <div className="mx-auto grid max-w-[1200px] grid-cols-4 gap-6">
                    {STATS.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl border border-gray-200 bg-white p-5"
                        >
                            <p className="text-xs font-semibold text-gray-600">{stat.label}</p>
                            <h3 className="mt-1 text-2xl font-bold">{stat.value}</h3>
                            <p className="mt-1 text-sm text-gray-600">{stat.detail}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section id="features" className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="mb-8 flex flex-col items-start gap-2">
                    <Badge type="pill-color" color="purple" size="sm">
                        Features
                    </Badge>
                    <h2 className="text-2xl font-bold">Engineered for server-side performance</h2>
                    <p className="text-gray-600">
                        Every primitive compiles to clean semantic markup and static styles.
                    </p>
                </div>
                <div className="grid grid-cols-3 gap-6">
                    {FEATURES.map((feature) => (
                        <div
                            key={feature.title}
                            className="flex flex-col rounded-xl border border-gray-200 bg-white"
                        >
                            <div className="flex flex-col items-start gap-1.5 px-6 pt-6">
                                <Badge type="pill-color" color="brand" size="sm">
                                    {feature.tag}
                                </Badge>
                                <h3 className="text-lg font-semibold">{feature.title}</h3>
                                <p className="text-sm text-gray-600">{feature.description}</p>
                            </div>
                            <div className="flex-1 p-6">
                                <hr className="border-gray-200" />
                            </div>
                            <div className="flex items-center px-6 pb-6">
                                <Button size="sm" color="tertiary">
                                    Learn more
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="mb-10 flex flex-col items-center gap-2 text-center">
                    <Badge type="pill-color" color="brand" size="sm">
                        Pricing
                    </Badge>
                    <h2 className="text-2xl font-bold">Simple, transparent plans</h2>
                    <p className="text-gray-600">Start free and scale when your team grows.</p>
                </div>
                <div className="grid grid-cols-3 gap-6">
                    {PRICING_TIERS.map((tier) => (
                        <div
                            key={tier.name}
                            className={
                                tier.featured
                                    ? "flex flex-col rounded-xl bg-white shadow-md"
                                    : "flex flex-col rounded-xl border border-gray-200 bg-white"
                            }
                        >
                            <div className="flex flex-col gap-1.5 px-6 pt-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">{tier.name}</h3>
                                    <Badge
                                        type="pill-color"
                                        color={tier.featured ? "brand" : "gray"}
                                        size="sm"
                                    >
                                        {tier.badge}
                                    </Badge>
                                </div>
                                <h3 className="text-3xl font-bold">{tier.price}</h3>
                                <p className="text-sm text-gray-600">{tier.description}</p>
                            </div>
                            <div className="flex flex-1 flex-col gap-2 p-6">
                                <hr className="border-gray-200" />
                                <div className="flex flex-col gap-2 pt-2">
                                    {tier.perks.map((perk) => (
                                        <p key={perk} className="text-sm text-gray-600">
                                            • {perk}
                                        </p>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center px-6 pb-6">
                                <Button
                                    size="md"
                                    color={tier.featured ? "primary" : "secondary"}
                                    className="w-full"
                                >
                                    {tier.cta}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Waitlist CTA */}
            <section className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                    <div className="flex flex-col items-center gap-4">
                        <h2 className="text-2xl font-bold">Stay in the loop</h2>
                        <p className="max-w-[500px] text-gray-600">
                            Get updates when new components and benchmark reports land.
                        </p>
                        <div className="flex w-full max-w-[420px] items-center gap-3">
                            <Input placeholder="you@company.com" type="email" className="flex-1" />
                            <Button color="primary" size="md">
                                Subscribe
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="mx-auto max-w-[1200px] px-6 py-8">
                <hr className="border-gray-200" />
                <div className="flex items-center justify-between pt-6">
                    <p className="text-sm text-gray-600">
                        © 2026 Acme Design. Internal SSR benchmark fixture.
                    </p>
                    <div className="flex items-center gap-4">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="text-sm text-gray-600 hover:text-gray-900"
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
            return <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm font-medium text-gray-900">Item {index}</div>;
        case 1:
            return <div className="rounded border border-gray-200 bg-gray-50 p-3 text-xs font-normal text-gray-600">Item {index}</div>;
        case 2:
            return <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-base font-semibold text-blue-600">Item {index}</div>;
        case 3:
            return <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 text-sm font-bold text-purple-600">Item {index}</div>;
        case 4:
            return <div className="rounded-md border border-gray-200 bg-gray-100 p-2 text-xs font-medium text-gray-900">Item {index}</div>;
        case 5:
            return <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-600">Item {index}</div>;
        case 6:
            return <div className="rounded-full border border-amber-200 bg-amber-50 px-5 py-2 text-xs font-bold text-amber-600">Item {index}</div>;
        case 7:
            return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">Item {index}</div>;
        case 8:
            return <div className="rounded border border-sky-200 bg-sky-50 px-3 py-4 text-base font-normal text-sky-600">Item {index}</div>;
        default:
            return <div className="m-1 rounded-lg border border-gray-200 bg-white p-3 text-sm font-semibold text-gray-600">Item {index}</div>;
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
            return <Button color="primary" size="sm">Action {index}</Button>;
        case 1:
            return <Button color="secondary" size="md">Action {index}</Button>;
        case 2:
            return <Button color="secondary" size="sm">Action {index}</Button>;
        case 3:
            return <Button color="tertiary" size="md">Action {index}</Button>;
        default:
            return <Button color="primary" size="lg">Action {index}</Button>;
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
                <div
                    key={i}
                    className={
                        i % 2 === 0
                            ? "flex flex-col rounded-xl border border-gray-200 bg-white"
                            : "flex flex-col rounded-xl bg-white shadow-md"
                    }
                >
                    <div className="flex flex-col items-start gap-1.5 px-4 pt-4">
                        <Badge
                            type="pill-color"
                            color={i % 3 === 0 ? "brand" : "purple"}
                            size="sm"
                        >
                            Tag {i % 5}
                        </Badge>
                        <h3 className="text-base font-semibold">Card {i}</h3>
                        <p className="text-sm text-gray-600">Summary description for item {i}.</p>
                    </div>
                    <div className="flex-1 p-4">
                        <p className="text-sm text-gray-600">
                            Detailed body copy for benchmark card number {i}.
                        </p>
                    </div>
                    <div className="flex items-center px-4 pb-4">
                        <Button size="sm" color={i % 2 === 0 ? "primary" : "secondary"}>
                            Open
                        </Button>
                    </div>
                </div>
            ))}
        </div>
    );
}
