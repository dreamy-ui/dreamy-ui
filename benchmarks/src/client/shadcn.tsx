import { useMemo, useState } from "react";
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
import { Switch } from "../vendor/shadcn/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../vendor/shadcn/tabs";
import {
    CLIENT_BOX_INDICES,
    CLIENT_BUTTON_INDICES,
    CLIENT_CARD_DATA,
    CLIENT_SWITCH_INDICES
} from "./data";

function BoxItem({ index, shift }: { index: number; shift: number }) {
    switch ((index + shift) % 10) {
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
        <div className="bg-background text-foreground min-h-screen p-6">
            <div className="mx-auto flex max-w-[1280px] flex-col gap-5">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold">Client Benchmark — shadcn/ui v4</h1>
                    <Badge variant="outline">
                        Clicks: {clickCount} | Cards: {visibleCards.length}
                    </Badge>
                </div>

                <Tabs value={tab} onValueChange={setTab}>
                    <TabsList>
                        <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                        <TabsTrigger value="boxes" data-testid="tab-boxes">1000x Boxes</TabsTrigger>
                        <TabsTrigger value="buttons" data-testid="tab-buttons">500x Buttons</TabsTrigger>
                        <TabsTrigger value="controls" data-testid="tab-controls">100x Switches</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview">
                        <div className="flex flex-col gap-4 pt-4">
                            <div className="flex items-center gap-3">
                                <Input
                                    data-testid="search-input"
                                    placeholder="Filter cards..."
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    className="max-w-[320px]"
                                />
                                <Button
                                    data-testid="bulk-toggle"
                                    variant={accentFlipped ? "default" : "outline"}
                                    onClick={() => setAccentFlipped((v) => !v)}
                                >
                                    Toggle Accent
                                </Button>
                            </div>
                            <div className="grid grid-cols-4 gap-4">
                                {visibleCards.map((c) => {
                                    const elevated = accentFlipped ? c.id % 2 === 0 : c.id % 2 === 1;
                                    return (
                                        <Card
                                            key={c.id}
                                            className={elevated ? "py-4 shadow-md border-transparent" : "py-4"}
                                        >
                                            <CardHeader className="px-4">
                                                <Badge
                                                    variant={accentFlipped ? "secondary" : "outline"}
                                                    className="w-fit"
                                                >
                                                    {c.tag}
                                                </Badge>
                                                <CardTitle>{c.title}</CardTitle>
                                                <CardDescription>{c.summary}</CardDescription>
                                            </CardHeader>
                                            <CardContent className="px-4">
                                                <p className="text-sm text-muted-foreground">{c.body}</p>
                                            </CardContent>
                                            <CardFooter className="px-4">
                                                <Button
                                                    size="sm"
                                                    variant={elevated ? "default" : "outline"}
                                                    onClick={() => setClickCount((n) => n + 1)}
                                                >
                                                    Open
                                                </Button>
                                            </CardFooter>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="boxes">
                        <div className="flex flex-col gap-4 pt-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    data-testid="flip-boxes"
                                    variant="default"
                                    onClick={() => setBoxShift((s) => s + 1)}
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
                    </TabsContent>

                    <TabsContent value="buttons">
                        <div className="flex flex-wrap gap-2 pt-4">
                            {CLIENT_BUTTON_INDICES.map((i) => (
                                <Button
                                    key={i}
                                    data-testid={`bench-btn-${i}`}
                                    size={i % 3 === 0 ? "sm" : "default"}
                                    variant={
                                        i % 5 === 0
                                            ? "default"
                                            : i % 5 === 1
                                              ? "secondary"
                                              : i % 5 === 2
                                                ? "outline"
                                                : i % 5 === 3
                                                  ? "ghost"
                                                  : "default"
                                    }
                                    onClick={() => setClickCount((n) => n + 1)}
                                >
                                    Action {i}
                                </Button>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="controls">
                        <div className="flex flex-col gap-4 pt-4">
                            <div className="flex items-center gap-3">
                                <Button
                                    data-testid="toggle-all-switches"
                                    variant="default"
                                    onClick={() =>
                                        setSwitches((prev) => prev.map((v) => !v))
                                    }
                                >
                                    Toggle All Switches
                                </Button>
                            </div>
                            <div className="grid grid-cols-5 gap-3">
                                {CLIENT_SWITCH_INDICES.map((i) => (
                                    <label key={i} className="flex items-center gap-2 text-sm">
                                        <Switch
                                            checked={switches[i]}
                                            onCheckedChange={(checked) =>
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
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
