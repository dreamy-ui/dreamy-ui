import "../scenarios/plain.css";
import { useMemo, useState } from "react";
import {
    CLIENT_BOX_INDICES,
    CLIENT_BUTTON_INDICES,
    CLIENT_CARD_DATA,
    CLIENT_SWITCH_INDICES
} from "./data";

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
        <div className="p-page" style={{ padding: 24 }}>
            <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="p-between">
                    <h1 style={{ fontSize: 22, margin: 0 }}>Client Benchmark — Plain HTML</h1>
                    <span className="p-badge p-badge-outline">Clicks: {clickCount} | Cards: {visibleCards.length}</span>
                </div>

                <div role="tablist" style={{ display: "flex", gap: 8, borderBottom: "1px solid #e5e7eb", paddingBottom: 8 }}>
                    {[
                        ["overview", "Overview"],
                        ["boxes", "1000x Boxes"],
                        ["buttons", "500x Buttons"],
                        ["controls", "100x Switches"]
                    ].map(([id, label]) => (
                        <button
                            key={id}
                            role="tab"
                            type="button"
                            aria-selected={tab === id}
                            data-testid={`tab-${id}`}
                            className={tab === id ? "p-btn p-btn-primary p-btn-sm" : "p-btn p-btn-ghost p-btn-sm"}
                            onClick={() => setTab(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {tab === "overview" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div style={{ display: "flex", gap: 12 }}>
                            <input
                                data-testid="search-input"
                                placeholder="Filter cards..."
                                className="p-input"
                                style={{ maxWidth: 320 }}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button
                                data-testid="bulk-toggle"
                                type="button"
                                className={accentFlipped ? "p-btn p-btn-primary p-btn-md" : "p-btn p-btn-outline p-btn-md"}
                                onClick={() => setAccentFlipped((v) => !v)}
                            >
                                Toggle Accent
                            </button>
                        </div>
                        <div className="p-grid-4" style={{ maxWidth: "none" }}>
                            {visibleCards.map((c) => {
                                const elevated = accentFlipped ? c.id % 2 === 0 : c.id % 2 === 1;
                                return (
                                    <div key={c.id} className={elevated ? "p-card p-card-elevated p-card-sm" : "p-card p-card-outline p-card-sm"}>
                                        <div className="p-card-header">
                                            <span className={accentFlipped ? "p-badge p-badge-secondary" : "p-badge p-badge-outline"}>{c.tag}</span>
                                            <h3 className="p-card-title">{c.title}</h3>
                                            <p className="p-card-desc">{c.summary}</p>
                                        </div>
                                        <div className="p-card-body">
                                            <p className="p-muted-sm">{c.body}</p>
                                        </div>
                                        <div className="p-card-footer">
                                            <button
                                                type="button"
                                                className={elevated ? "p-btn p-btn-primary p-btn-sm" : "p-btn p-btn-outline p-btn-sm"}
                                                onClick={() => setClickCount((n) => n + 1)}
                                            >
                                                Open
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {tab === "boxes" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <button
                                data-testid="flip-boxes"
                                type="button"
                                className="p-btn p-btn-primary p-btn-md"
                                onClick={() => setBoxShift((s) => s + 1)}
                            >
                                Shift Styles ({boxShift})
                            </button>
                        </div>
                        <div className="p-grid-4" style={{ maxWidth: "none" }}>
                            {CLIENT_BOX_INDICES.map((i) => (
                                <div key={i} className={`p-box p-box-${(i + boxShift) % 10}`}>Item {i}</div>
                            ))}
                        </div>
                    </div>
                )}

                {tab === "buttons" && (
                    <div className="p-wrap" style={{ padding: 0 }}>
                        {CLIENT_BUTTON_INDICES.map((i) => (
                            <button
                                key={i}
                                data-testid={`bench-btn-${i}`}
                                type="button"
                                className={
                                    i % 5 === 0 ? "p-btn p-btn-primary p-btn-sm"
                                    : i % 5 === 1 ? "p-btn p-btn-secondary p-btn-md"
                                    : i % 5 === 2 ? "p-btn p-btn-outline p-btn-sm"
                                    : i % 5 === 3 ? "p-btn p-btn-ghost p-btn-md"
                                    : "p-btn p-btn-solid p-btn-lg"
                                }
                                onClick={() => setClickCount((n) => n + 1)}
                            >
                                Action {i}
                            </button>
                        ))}
                    </div>
                )}

                {tab === "controls" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <button
                                data-testid="toggle-all-switches"
                                type="button"
                                className="p-btn p-btn-primary p-btn-md"
                                onClick={() => setSwitches((prev) => prev.map((v) => !v))}
                            >
                                Toggle All Switches
                            </button>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
                            {CLIENT_SWITCH_INDICES.map((i) => (
                                <label key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                                    <input
                                        type="checkbox"
                                        checked={switches[i]}
                                        onChange={(e) =>
                                            setSwitches((prev) => {
                                                const next = prev.slice();
                                                next[i] = e.target.checked;
                                                return next;
                                            })
                                        }
                                    />
                                    <span>Option {i}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
