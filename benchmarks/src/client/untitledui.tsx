import { useMemo, useState } from "react";
import { Tab, TabList, TabPanel, Tabs } from "../vendor/untitledui/tabs";
import { Badge } from "../vendor/untitledui/badges";
import { Button } from "../vendor/untitledui/button";
import { Input } from "../vendor/untitledui/input";
import { Toggle } from "../vendor/untitledui/toggle";
import {
    CLIENT_BOX_INDICES,
    CLIENT_BUTTON_INDICES,
    CLIENT_CARD_DATA,
    CLIENT_SWITCH_INDICES
} from "./data";

function BoxItem({ index, shift }: { index: number; shift: number }) {
    switch ((index + shift) % 10) {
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
        <div className="bg-white text-gray-900 min-h-screen p-6">
            <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold">Client Benchmark — Untitled UI</h1>
                    <Badge type="pill-color" color="brand" size="sm">
                        Clicks: {clickCount} | Cards: {visibleCards.length}
                    </Badge>
                </div>

                <Tabs selectedKey={tab} onSelectionChange={(k) => setTab(String(k))}>
                    <TabList type="underline" aria-label="Benchmark sections">
                        <Tab id="overview" data-testid="tab-overview">Overview</Tab>
                        <Tab id="boxes" data-testid="tab-boxes">1000x Boxes</Tab>
                        <Tab id="buttons" data-testid="tab-buttons">500x Buttons</Tab>
                        <Tab id="controls" data-testid="tab-controls">100x Switches</Tab>
                    </TabList>

                    <TabPanel id="overview">
                        <div className="flex flex-col gap-4 pt-4">
                            <div className="flex items-center gap-3">
                                <div className="w-[320px]">
                                    <Input
                                        aria-label="Filter cards"
                                        placeholder="Filter cards..."
                                        value={query}
                                        onChange={setQuery}
                                    />
                                </div>
                                <Button
                                    data-testid="bulk-toggle"
                                    color={accentFlipped ? "primary" : "secondary"}
                                    onPress={() => setAccentFlipped((v) => !v)}
                                >
                                    Toggle Accent
                                </Button>
                            </div>
                            <div className="grid grid-cols-4 gap-4">
                                {visibleCards.map((c) => {
                                    const elevated = accentFlipped ? c.id % 2 === 0 : c.id % 2 === 1;
                                    return (
                                        <div
                                            key={c.id}
                                            className={
                                                elevated
                                                    ? "flex flex-col rounded-xl bg-white shadow-md"
                                                    : "flex flex-col rounded-xl border border-gray-200 bg-white"
                                            }
                                        >
                                            <div className="flex flex-col items-start gap-1.5 px-4 pt-4">
                                                <Badge
                                                    type="pill-color"
                                                    color={accentFlipped ? "purple" : "brand"}
                                                    size="sm"
                                                >
                                                    {c.tag}
                                                </Badge>
                                                <h3 className="text-base font-semibold">{c.title}</h3>
                                                <p className="text-sm text-gray-600">{c.summary}</p>
                                            </div>
                                            <div className="flex-1 p-4">
                                                <p className="text-sm text-gray-600">{c.body}</p>
                                            </div>
                                            <div className="flex items-center px-4 pb-4">
                                                <Button
                                                    size="sm"
                                                    color={elevated ? "primary" : "secondary"}
                                                    onPress={() => setClickCount((n) => n + 1)}
                                                >
                                                    Open
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel id="boxes">
                        <div className="flex flex-col gap-4 pt-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    data-testid="flip-boxes"
                                    color="primary"
                                    onPress={() => setBoxShift((s) => s + 1)}
                                >
                                    Shift Styles ({boxShift})
                                </Button>
                            </div>
                            <div className="grid grid-cols-4 gap-3">
                                {CLIENT_BOX_INDICES.map((i) => (
                                    <BoxItem key={i} index={i} shift={boxShift} />
                                ))}
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel id="buttons">
                        <div className="flex flex-wrap gap-2 pt-4">
                            {CLIENT_BUTTON_INDICES.map((i) => (
                                <Button
                                    key={i}
                                    data-testid={`bench-btn-${i}`}
                                    size={i % 3 === 0 ? "sm" : "md"}
                                    color={
                                        i % 5 === 0
                                            ? "primary"
                                            : i % 5 === 1
                                              ? "secondary"
                                              : i % 5 === 2
                                                ? "secondary"
                                                : i % 5 === 3
                                                  ? "tertiary"
                                                  : "primary"
                                    }
                                    onPress={() => setClickCount((n) => n + 1)}
                                >
                                    Action {i}
                                </Button>
                            ))}
                        </div>
                    </TabPanel>

                    <TabPanel id="controls">
                        <div className="flex flex-col gap-4 pt-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    data-testid="toggle-all-switches"
                                    color="primary"
                                    onPress={() =>
                                        setSwitches((prev) => prev.map((v) => !v))
                                    }
                                >
                                    Toggle All Switches
                                </Button>
                            </div>
                            <div className="grid grid-cols-5 gap-3">
                                {CLIENT_SWITCH_INDICES.map((i) => (
                                    <Toggle
                                        key={i}
                                        isSelected={switches[i]}
                                        label={`Option ${i}`}
                                        onChange={(checked) =>
                                            setSwitches((prev) => {
                                                const next = prev.slice();
                                                next[i] = checked;
                                                return next;
                                            })
                                        }
                                    />
                                ))}
                            </div>
                        </div>
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    );
}
