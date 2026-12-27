import "./plain.css";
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

function initials(name: string) {
    return name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2);
}

export function LandingPage() {
    return (
        <div className="p-page">
            <header className="p-header">
                <div className="p-header-inner">
                    <div className="p-hstack-3">
                        <span className="p-badge p-badge-outline">UI</span>
                        <span className="p-brand">Acme Design</span>
                    </div>
                    <nav className="p-hstack-6">
                        {NAV_LINKS.map((item) => (
                            <a key={item.href} href={item.href} className="p-link">
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="p-hstack-3">
                        <button type="button" className="p-btn p-btn-ghost p-btn-sm">Sign in</button>
                        <button type="button" className="p-btn p-btn-primary p-btn-sm">Get started</button>
                    </div>
                </div>
            </header>

            <section className="p-hero">
                <div className="p-vstack-6">
                    <span className="p-badge p-badge-primary">New v2.0 Benchmark Release</span>
                    <h1 className="p-h1">Build fast, accessible interfaces without runtime CSS overhead</h1>
                    <p className="p-lead">
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </p>
                    <div className="p-hstack-4">
                        <button type="button" className="p-btn p-btn-primary p-btn-lg">Start building</button>
                        <button type="button" className="p-btn p-btn-outline p-btn-lg">Read the docs</button>
                    </div>
                    <div className="p-hstack-3 p-pt-4">
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <span key={name} className="p-avatar">{initials(name)}</span>
                        ))}
                        <span className="p-muted-sm">Trusted by engineering teams worldwide</span>
                    </div>
                </div>
            </section>

            <section className="p-stats-section">
                <div className="p-grid-4">
                    {STATS.map((stat) => (
                        <div key={stat.label} className="p-stat-card">
                            <p className="p-stat-label">{stat.label}</p>
                            <h3 className="p-stat-value">{stat.value}</h3>
                            <p className="p-muted-sm">{stat.detail}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="features" className="p-section">
                <div className="p-vstack-start p-mb-8">
                    <span className="p-badge p-badge-secondary">Features</span>
                    <h2 className="p-h2">Engineered for server-side performance</h2>
                    <p className="p-muted">Every primitive compiles to clean semantic markup and static styles.</p>
                </div>
                <div className="p-grid-3">
                    {FEATURES.map((feature) => (
                        <div key={feature.title} className="p-card p-card-outline">
                            <div className="p-card-header">
                                <span className="p-badge p-badge-outline">{feature.tag}</span>
                                <h3 className="p-card-title">{feature.title}</h3>
                                <p className="p-card-desc">{feature.description}</p>
                            </div>
                            <div className="p-card-body">
                                <hr className="p-divider" />
                            </div>
                            <div className="p-card-footer">
                                <button type="button" className="p-btn p-btn-ghost p-btn-sm">Learn more</button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section id="pricing" className="p-section">
                <div className="p-vstack-2 p-mb-10">
                    <span className="p-badge p-badge-primary">Pricing</span>
                    <h2 className="p-h2">Simple, transparent plans</h2>
                    <p className="p-muted">Start free and scale when your team grows.</p>
                </div>
                <div className="p-grid-3">
                    {PRICING_TIERS.map((tier) => (
                        <div key={tier.name} className={tier.featured ? "p-card p-card-elevated" : "p-card p-card-outline"}>
                            <div className="p-card-header">
                                <div className="p-between">
                                    <h3 className="p-card-title">{tier.name}</h3>
                                    <span className={tier.featured ? "p-badge p-badge-primary" : "p-badge p-badge-outline"}>{tier.badge}</span>
                                </div>
                                <h3 className="p-price">{tier.price}</h3>
                                <p className="p-card-desc">{tier.description}</p>
                            </div>
                            <div className="p-card-body">
                                <hr className="p-divider" />
                                <div className="p-stack-2">
                                    {tier.perks.map((perk) => (
                                        <p key={perk} className="p-muted-sm">• {perk}</p>
                                    ))}
                                </div>
                            </div>
                            <div className="p-card-footer">
                                <button type="button" className={tier.featured ? "p-btn p-btn-primary p-btn-md p-w-full" : "p-btn p-btn-outline p-btn-md p-w-full"}>
                                    {tier.cta}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="p-section">
                <div className="p-cta-box">
                    <div className="p-vstack-4">
                        <h2 className="p-h2">Stay in the loop</h2>
                        <p className="p-muted">Get updates when new components and benchmark reports land.</p>
                        <div className="p-cta-row">
                            <input type="email" placeholder="you@company.com" className="p-input" />
                            <button type="button" className="p-btn p-btn-primary p-btn-md">Subscribe</button>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="p-footer">
                <hr className="p-divider" />
                <div className="p-footer-inner">
                    <p className="p-muted-sm">© 2026 Acme Design. Internal SSR benchmark fixture.</p>
                    <div className="p-hstack-4">
                        {NAV_LINKS.map((item) => (
                            <a key={item.href} href={item.href} className="p-link">{item.label}</a>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}

export function Boxes1000() {
    return (
        <div className="p-grid-4 p-p-4">
            {BOX_INDICES.map((i) => (
                <div key={i} className={`p-box p-box-${i % 10}`}>Item {i}</div>
            ))}
        </div>
    );
}

export function Buttons1000() {
    return (
        <div className="p-wrap">
            {BUTTON_INDICES.map((i) => {
                const mod = i % 5;
                const cls =
                    mod === 0 ? "p-btn p-btn-primary p-btn-sm"
                    : mod === 1 ? "p-btn p-btn-secondary p-btn-md"
                    : mod === 2 ? "p-btn p-btn-outline p-btn-sm"
                    : mod === 3 ? "p-btn p-btn-ghost p-btn-md"
                    : "p-btn p-btn-solid p-btn-lg";
                return <button key={i} type="button" className={cls}>Action {i}</button>;
            })}
        </div>
    );
}

export function Cards200() {
    return (
        <div className="p-grid-4 p-p-4">
            {CARD_INDICES.map((i) => (
                <div key={i} className={i % 2 === 0 ? "p-card p-card-outline p-card-sm" : "p-card p-card-elevated p-card-sm"}>
                    <div className="p-card-header">
                        <span className="p-badge p-badge-outline">Tag {i % 5}</span>
                        <h3 className="p-card-title">Card {i}</h3>
                        <p className="p-card-desc">Summary description for item {i}.</p>
                    </div>
                    <div className="p-card-body">
                        <p className="p-muted-sm">Detailed body copy for benchmark card number {i}.</p>
                    </div>
                    <div className="p-card-footer">
                        <button type="button" className={i % 2 === 0 ? "p-btn p-btn-primary p-btn-sm" : "p-btn p-btn-outline p-btn-sm"}>
                            Open
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
