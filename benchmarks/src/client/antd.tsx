import { Button, Card, Flex, Input, Switch, Tabs, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import {
    CLIENT_BOX_INDICES,
    CLIENT_BUTTON_INDICES,
    CLIENT_CARD_DATA,
    CLIENT_SWITCH_INDICES
} from "./data";

const { Title, Text } = Typography;

function BoxItem({ index, shift }: { index: number; shift: number }) {
    switch ((index + shift) % 10) {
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

export function App() {
    const [tab, setTab] = useState("overview");
    const [query, setQuery] = useState("");
    const [accentFlipped, setAccentFlipped] = useState(false);
    const [boxShift, setBoxShift] = useState(0);
    const [clickCount, setClickCount] = useState(0);
    const [switches, setSwitches] = useState<boolean[]>(() =>
        CLIENT_SWITCH_INDICES.map((i) => i % 2 === 0)
    );

    const visibleCards = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return CLIENT_CARD_DATA;
        return CLIENT_CARD_DATA.filter(
            (c) => c.title.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
        );
    }, [query]);

    return (
        <div style={{ background: "#fff", color: "#111", minHeight: "100vh", padding: 24 }}>
            <Flex vertical gap={20} style={{ maxWidth: 1280, margin: "0 auto" }}>
                <Flex justify="space-between" align="center">
                    <Title level={4} style={{ margin: 0 }}>Client Benchmark — Ant Design v6</Title>
                    <Tag color="blue">Clicks: {clickCount} | Cards: {visibleCards.length}</Tag>
                </Flex>

                <Tabs
                    activeKey={tab}
                    onChange={setTab}
                    items={[
                        {
                            key: "overview",
                            label: <span data-testid="tab-overview">Overview</span>,
                            children: (
                                <Flex vertical gap={16} style={{ paddingTop: 12 }}>
                                    <Flex gap={12}>
                                        <Input
                                            data-testid="search-input"
                                            placeholder="Filter cards..."
                                            value={query}
                                            onChange={(e) => setQuery(e.target.value)}
                                            style={{ width: 320 }}
                                        />
                                        <Button
                                            data-testid="bulk-toggle"
                                            type={accentFlipped ? "primary" : "default"}
                                            onClick={() => setAccentFlipped((v) => !v)}
                                        >
                                            Toggle Accent
                                        </Button>
                                    </Flex>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                                        {visibleCards.map((c) => {
                                            const elevated = accentFlipped ? c.id % 2 === 0 : c.id % 2 === 1;
                                            return (
                                                <Card
                                                    key={c.id}
                                                    size="small"
                                                    variant={elevated ? "borderless" : "outlined"}
                                                    style={elevated ? { boxShadow: "0 4px 12px rgba(0,0,0,0.08)" } : undefined}
                                                >
                                                    <Flex vertical gap={8} align="flex-start">
                                                        <Tag color={accentFlipped ? "purple" : "blue"}>{c.tag}</Tag>
                                                        <Title level={5} style={{ margin: 0 }}>{c.title}</Title>
                                                        <Text type="secondary">{c.summary}</Text>
                                                        <Text type="secondary">{c.body}</Text>
                                                        <Button
                                                            size="small"
                                                            type={elevated ? "primary" : "default"}
                                                            onClick={() => setClickCount((n) => n + 1)}
                                                        >
                                                            Open
                                                        </Button>
                                                    </Flex>
                                                </Card>
                                            );
                                        })}
                                    </div>
                                </Flex>
                            )
                        },
                        {
                            key: "boxes",
                            label: <span data-testid="tab-boxes">1000x Boxes</span>,
                            children: (
                                <Flex vertical gap={16} style={{ paddingTop: 12 }}>
                                    <div>
                                        <Button
                                            data-testid="flip-boxes"
                                            type="primary"
                                            onClick={() => setBoxShift((s) => s + 1)}
                                        >
                                            Shift Styles ({boxShift})
                                        </Button>
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                                        {CLIENT_BOX_INDICES.map((i) => (
                                            <BoxItem key={i} index={i} shift={boxShift} />
                                        ))}
                                    </div>
                                </Flex>
                            )
                        },
                        {
                            key: "buttons",
                            label: <span data-testid="tab-buttons">500x Buttons</span>,
                            children: (
                                <Flex wrap="wrap" gap={8} style={{ paddingTop: 12 }}>
                                    {CLIENT_BUTTON_INDICES.map((i) => (
                                        <Button
                                            key={i}
                                            data-testid={`bench-btn-${i}`}
                                            size={i % 3 === 0 ? "small" : "middle"}
                                            type={i % 5 === 0 ? "primary" : i % 5 === 3 ? "text" : "default"}
                                            onClick={() => setClickCount((n) => n + 1)}
                                        >
                                            Action {i}
                                        </Button>
                                    ))}
                                </Flex>
                            )
                        },
                        {
                            key: "controls",
                            label: <span data-testid="tab-controls">100x Switches</span>,
                            children: (
                                <Flex vertical gap={16} style={{ paddingTop: 12 }}>
                                    <div>
                                        <Button
                                            data-testid="toggle-all-switches"
                                            type="primary"
                                            onClick={() => setSwitches((prev) => prev.map((v) => !v))}
                                        >
                                            Toggle All Switches
                                        </Button>
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
                                        {CLIENT_SWITCH_INDICES.map((i) => (
                                            <label key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                <Switch
                                                    checked={switches[i]}
                                                    onChange={(checked) =>
                                                        setSwitches((prev) => {
                                                            const next = prev.slice();
                                                            next[i] = checked;
                                                            return next;
                                                        })
                                                    }
                                                />
                                                <span>Option {i}</span>
                                            </label>
                                        ))}
                                    </div>
                                </Flex>
                            )
                        }
                    ]}
                />
            </Flex>
        </div>
    );
}
