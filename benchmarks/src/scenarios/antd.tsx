import { Avatar, Button, Card, Divider, Flex, Input, Space, Tag, Typography } from "antd";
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

const { Title, Paragraph, Text, Link } = Typography;

function initials(name: string) {
    return name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2);
}

export function LandingPage() {
    return (
        <div style={{ background: "#fff", color: "#111", minHeight: "100vh" }}>
            {/* Header */}
            <header style={{ borderBottom: "1px solid #e5e7eb", padding: "16px 24px" }}>
                <Flex align="center" justify="space-between" style={{ maxWidth: 1200, margin: "0 auto" }}>
                    <Space size={12}>
                        <Tag color="blue">UI</Tag>
                        <Text strong style={{ fontSize: 18 }}>
                            Acme Design
                        </Text>
                    </Space>
                    <Space size={24}>
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href}>
                                {item.label}
                            </Link>
                        ))}
                    </Space>
                    <Space size={12}>
                        <Button size="small" type="text">
                            Sign in
                        </Button>
                        <Button size="small" type="primary">
                            Get started
                        </Button>
                    </Space>
                </Flex>
            </header>

            {/* Hero */}
            <section style={{ padding: "80px 24px", maxWidth: 1200, margin: "0 auto" }}>
                <Flex vertical align="center" gap={24} style={{ textAlign: "center" }}>
                    <Tag color="blue">New v2.0 Benchmark Release</Tag>
                    <Title level={1} style={{ maxWidth: 760, margin: 0 }}>
                        Build fast, accessible interfaces without runtime CSS overhead
                    </Title>
                    <Paragraph type="secondary" style={{ maxWidth: 620, fontSize: 18, margin: 0 }}>
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </Paragraph>
                    <Space size={16}>
                        <Button size="large" type="primary">
                            Start building
                        </Button>
                        <Button size="large">Read the docs</Button>
                    </Space>
                    <Space size={12} style={{ paddingTop: 16 }}>
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <Avatar key={name} size="small">
                                {initials(name)}
                            </Avatar>
                        ))}
                        <Text type="secondary">Trusted by engineering teams worldwide</Text>
                    </Space>
                </Flex>
            </section>

            {/* Stats */}
            <section style={{ padding: "48px 24px", borderTop: "1px solid #e5e7eb", borderBottom: "1px solid #e5e7eb", background: "#f9fafb" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, maxWidth: 1200, margin: "0 auto" }}>
                    {STATS.map((stat) => (
                        <Card key={stat.label} size="small">
                            <Text type="secondary" strong style={{ fontSize: 12 }}>
                                {stat.label}
                            </Text>
                            <Title level={3} style={{ margin: "4px 0" }}>
                                {stat.value}
                            </Title>
                            <Text type="secondary">{stat.detail}</Text>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section id="features" style={{ padding: "64px 24px", maxWidth: 1200, margin: "0 auto" }}>
                <Flex vertical align="flex-start" gap={8} style={{ marginBottom: 32 }}>
                    <Tag color="purple">Features</Tag>
                    <Title level={2} style={{ margin: 0 }}>
                        Engineered for server-side performance
                    </Title>
                    <Text type="secondary">
                        Every primitive compiles to clean semantic markup and static styles.
                    </Text>
                </Flex>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
                    {FEATURES.map((feature) => (
                        <Card key={feature.title}>
                            <Flex vertical gap={8} align="flex-start">
                                <Tag color="blue">{feature.tag}</Tag>
                                <Title level={4} style={{ margin: 0 }}>
                                    {feature.title}
                                </Title>
                                <Text type="secondary">{feature.description}</Text>
                                <Divider style={{ margin: "8px 0" }} />
                                <Button size="small" type="text">
                                    Learn more
                                </Button>
                            </Flex>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" style={{ padding: "64px 24px", maxWidth: 1200, margin: "0 auto" }}>
                <Flex vertical align="center" gap={8} style={{ marginBottom: 40, textAlign: "center" }}>
                    <Tag color="blue">Pricing</Tag>
                    <Title level={2} style={{ margin: 0 }}>
                        Simple, transparent plans
                    </Title>
                    <Text type="secondary">Start free and scale when your team grows.</Text>
                </Flex>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
                    {PRICING_TIERS.map((tier) => (
                        <Card key={tier.name} variant={tier.featured ? "borderless" : "outlined"} style={tier.featured ? { boxShadow: "0 8px 24px rgba(0,0,0,0.08)" } : undefined}>
                            <Flex vertical gap={12}>
                                <Flex justify="space-between" align="center">
                                    <Title level={4} style={{ margin: 0 }}>
                                        {tier.name}
                                    </Title>
                                    <Tag color={tier.featured ? "blue" : "default"}>{tier.badge}</Tag>
                                </Flex>
                                <Title level={2} style={{ margin: 0 }}>
                                    {tier.price}
                                </Title>
                                <Text type="secondary">{tier.description}</Text>
                                <Divider style={{ margin: "4px 0" }} />
                                <Flex vertical gap={6}>
                                    {tier.perks.map((perk) => (
                                        <Text key={perk} type="secondary">
                                            • {perk}
                                        </Text>
                                    ))}
                                </Flex>
                                <Button block type={tier.featured ? "primary" : "default"}>
                                    {tier.cta}
                                </Button>
                            </Flex>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Waitlist CTA */}
            <section style={{ padding: "64px 24px", maxWidth: 1200, margin: "0 auto" }}>
                <Card style={{ textAlign: "center", padding: 24 }}>
                    <Flex vertical gap={16} align="center">
                        <Title level={2} style={{ margin: 0 }}>
                            Stay in the loop
                        </Title>
                        <Text type="secondary" style={{ maxWidth: 500 }}>
                            Get updates when new components and benchmark reports land.
                        </Text>
                        <Flex gap={12} style={{ width: "100%", maxWidth: 420 }}>
                            <Input placeholder="you@company.com" type="email" />
                            <Button type="primary">Subscribe</Button>
                        </Flex>
                    </Flex>
                </Card>
            </section>

            {/* Footer */}
            <footer style={{ padding: "32px 24px", maxWidth: 1200, margin: "0 auto" }}>
                <Divider />
                <Flex align="center" justify="space-between" style={{ paddingTop: 12 }}>
                    <Text type="secondary">© 2026 Acme Design. Internal SSR benchmark fixture.</Text>
                    <Space size={16}>
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href}>
                                {item.label}
                            </Link>
                        ))}
                    </Space>
                </Flex>
            </footer>
        </div>
    );
}

function StyledBoxItem({ index }: { index: number }) {
    switch (index % 10) {
        case 0:
            return <Flex style={{ padding: 16, background: "#fff", color: "#111", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 14, fontWeight: 500 }}>Item {index}</Flex>;
        case 1:
            return <Flex style={{ padding: 12, background: "#f9fafb", color: "#52525b", border: "1px solid #e5e7eb", borderRadius: 4, fontSize: 12, fontWeight: 400 }}>Item {index}</Flex>;
        case 2:
            return <Flex style={{ padding: 20, background: "#eff6ff", color: "#2563eb", border: "1px solid #93c5fd", borderRadius: 12, fontSize: 16, fontWeight: 600 }}>Item {index}</Flex>;
        case 3:
            return <Flex style={{ padding: 16, background: "#f5f3ff", color: "#7c3aed", border: "1px solid #c4b5fd", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>Item {index}</Flex>;
        case 4:
            return <Flex style={{ padding: 8, background: "#f4f4f5", color: "#111", border: "1px solid #e5e7eb", borderRadius: 6, fontSize: 12, fontWeight: 500 }}>Item {index}</Flex>;
        case 5:
            return <Flex style={{ padding: "12px 16px", background: "#f0fdf4", color: "#16a34a", border: "1px solid #86efac", borderRadius: 8, fontSize: 14, fontWeight: 600 }}>Item {index}</Flex>;
        case 6:
            return <Flex style={{ padding: "8px 20px", background: "#fefce8", color: "#ca8a04", border: "1px solid #fde047", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>Item {index}</Flex>;
        case 7:
            return <Flex style={{ padding: 16, background: "#fef2f2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: 8, fontSize: 14, fontWeight: 500 }}>Item {index}</Flex>;
        case 8:
            return <Flex style={{ padding: "16px 12px", background: "#ecfeff", color: "#0891b2", border: "1px solid #67e8f9", borderRadius: 4, fontSize: 16, fontWeight: 400 }}>Item {index}</Flex>;
        default:
            return <Flex style={{ padding: 12, margin: 4, background: "#fff", color: "#52525b", border: "1px solid #e5e7eb", borderRadius: 10, fontSize: 14, fontWeight: 600 }}>Item {index}</Flex>;
    }
}

export function Boxes1000() {
    return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, padding: 16 }}>
            {BOX_INDICES.map((i) => (
                <StyledBoxItem key={i} index={i} />
            ))}
        </div>
    );
}

function StyledButtonItem({ index }: { index: number }) {
    switch (index % 5) {
        case 0:
            return <Button type="primary" size="small">Action {index}</Button>;
        case 1:
            return <Button type="primary" size="middle">Action {index}</Button>;
        case 2:
            return <Button size="small">Action {index}</Button>;
        case 3:
            return <Button type="text" size="middle">Action {index}</Button>;
        default:
            return <Button type="primary" size="large">Action {index}</Button>;
    }
}

export function Buttons1000() {
    return (
        <Flex wrap="wrap" gap={8} style={{ padding: 16 }}>
            {BUTTON_INDICES.map((i) => (
                <StyledButtonItem key={i} index={i} />
            ))}
        </Flex>
    );
}

export function Cards200() {
    return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, padding: 16 }}>
            {CARD_INDICES.map((i) => (
                <Card
                    key={i}
                    size="small"
                    variant={i % 2 === 0 ? "outlined" : "borderless"}
                    style={i % 2 === 0 ? undefined : { boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                >
                    <Flex vertical gap={8} align="flex-start">
                        <Tag color={i % 3 === 0 ? "blue" : "purple"}>Tag {i % 5}</Tag>
                        <Title level={5} style={{ margin: 0 }}>Card {i}</Title>
                        <Text type="secondary">Summary description for item {i}.</Text>
                        <Text type="secondary">Detailed body copy for benchmark card number {i}.</Text>
                        <Button size="small" type={i % 2 === 0 ? "primary" : "default"}>
                            Open
                        </Button>
                    </Flex>
                </Card>
            ))}
        </div>
    );
}
