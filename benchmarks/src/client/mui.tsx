import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    CardHeader,
    Chip,
    FormControlLabel,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    Typography
} from "@mui/material";
import { useMemo, useState } from "react";
import {
    CLIENT_BOX_INDICES,
    CLIENT_BUTTON_INDICES,
    CLIENT_CARD_DATA,
    CLIENT_SWITCH_INDICES
} from "./data";

function BoxItem({ index, shift }: { index: number; shift: number }) {
    switch ((index + shift) % 10) {
        case 0:
            return <Box sx={{ p: 2, bgcolor: "background.paper", color: "text.primary", border: "1px solid", borderColor: "divider", borderRadius: 2, fontSize: 14, fontWeight: 500 }}>Item {index}</Box>;
        case 1:
            return <Box sx={{ p: 1.5, bgcolor: "grey.50", color: "text.secondary", border: "1px solid", borderColor: "divider", borderRadius: 1, fontSize: 12, fontWeight: 400 }}>Item {index}</Box>;
        case 2:
            return <Box sx={{ p: 2.5, bgcolor: "primary.50", color: "primary.main", border: "1px solid", borderColor: "primary.light", borderRadius: 3, fontSize: 16, fontWeight: 600 }}>Item {index}</Box>;
        case 3:
            return <Box sx={{ p: 2, bgcolor: "secondary.50", color: "secondary.main", border: "1px solid", borderColor: "secondary.light", borderRadius: 2, fontSize: 14, fontWeight: 700 }}>Item {index}</Box>;
        case 4:
            return <Box sx={{ p: 1, bgcolor: "grey.100", color: "text.primary", border: "1px solid", borderColor: "divider", borderRadius: 1.5, fontSize: 12, fontWeight: 500 }}>Item {index}</Box>;
        case 5:
            return <Box sx={{ px: 2, py: 1.5, bgcolor: "success.50", color: "success.main", border: "1px solid", borderColor: "success.light", borderRadius: 2, fontSize: 14, fontWeight: 600 }}>Item {index}</Box>;
        case 6:
            return <Box sx={{ px: 2.5, py: 1, bgcolor: "warning.50", color: "warning.main", border: "1px solid", borderColor: "warning.light", borderRadius: 99, fontSize: 12, fontWeight: 700 }}>Item {index}</Box>;
        case 7:
            return <Box sx={{ p: 2, bgcolor: "error.50", color: "error.main", border: "1px solid", borderColor: "error.light", borderRadius: 2, fontSize: 14, fontWeight: 500 }}>Item {index}</Box>;
        case 8:
            return <Box sx={{ px: 1.5, py: 2, bgcolor: "info.50", color: "info.main", border: "1px solid", borderColor: "info.light", borderRadius: 1, fontSize: 16, fontWeight: 400 }}>Item {index}</Box>;
        default:
            return <Box sx={{ p: 1.5, m: 0.5, bgcolor: "background.paper", color: "text.secondary", border: "1px solid", borderColor: "divider", borderRadius: 2, fontSize: 14, fontWeight: 600 }}>Item {index}</Box>;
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
        <Box sx={{ bgcolor: "background.default", color: "text.primary", minHeight: "100vh", p: 3 }}>
            <Stack spacing={2.5} sx={{ maxWidth: 1280, mx: "auto" }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h5" fontWeight={700}>Client Benchmark — MUI v9</Typography>
                    <Chip label={`Clicks: ${clickCount} | Cards: ${visibleCards.length}`} variant="outlined" color="primary" size="small" />
                </Stack>

                <Tabs value={tab} onChange={(_, v) => setTab(v)}>
                    <Tab value="overview" label="Overview" data-testid="tab-overview" />
                    <Tab value="boxes" label="1000x Boxes" data-testid="tab-boxes" />
                    <Tab value="buttons" label="500x Buttons" data-testid="tab-buttons" />
                    <Tab value="controls" label="100x Switches" data-testid="tab-controls" />
                </Tabs>

                {tab === "overview" && (
                    <Stack spacing={2}>
                        <Stack direction="row" spacing={1.5}>
                            <TextField
                                inputProps={{ "data-testid": "search-input" }}
                                placeholder="Filter cards..."
                                size="small"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                sx={{ width: 320 }}
                            />
                            <Button
                                data-testid="bulk-toggle"
                                variant={accentFlipped ? "contained" : "outlined"}
                                onClick={() => setAccentFlipped((v) => !v)}
                            >
                                Toggle Accent
                            </Button>
                        </Stack>
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                            {visibleCards.map((c) => {
                                const elevated = accentFlipped ? c.id % 2 === 0 : c.id % 2 === 1;
                                return (
                                    <Card
                                        key={c.id}
                                        variant={elevated ? "elevation" : "outlined"}
                                        elevation={elevated ? 3 : 0}
                                    >
                                        <CardHeader
                                            title={
                                                <Stack spacing={0.5} alignItems="flex-start">
                                                    <Chip
                                                        label={c.tag}
                                                        size="small"
                                                        color={accentFlipped ? "secondary" : "primary"}
                                                        variant={accentFlipped ? "filled" : "outlined"}
                                                    />
                                                    <Typography variant="subtitle1" fontWeight={600}>{c.title}</Typography>
                                                </Stack>
                                            }
                                            subheader={c.summary}
                                        />
                                        <CardContent>
                                            <Typography variant="body2" color="text.secondary">{c.body}</Typography>
                                        </CardContent>
                                        <CardActions>
                                            <Button
                                                size="small"
                                                variant={elevated ? "contained" : "outlined"}
                                                onClick={() => setClickCount((n) => n + 1)}
                                            >
                                                Open
                                            </Button>
                                        </CardActions>
                                    </Card>
                                );
                            })}
                        </Box>
                    </Stack>
                )}

                {tab === "boxes" && (
                    <Stack spacing={2}>
                        <Box>
                            <Button
                                data-testid="flip-boxes"
                                variant="contained"
                                onClick={() => setBoxShift((s) => s + 1)}
                            >
                                Shift Styles ({boxShift})
                            </Button>
                        </Box>
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1.5 }}>
                            {CLIENT_BOX_INDICES.map((i) => (
                                <BoxItem key={i} index={i} shift={boxShift} />
                            ))}
                        </Box>
                    </Stack>
                )}

                {tab === "buttons" && (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                        {CLIENT_BUTTON_INDICES.map((i) => (
                            <Button
                                key={i}
                                data-testid={`bench-btn-${i}`}
                                size={i % 3 === 0 ? "small" : "medium"}
                                variant={
                                    i % 5 === 0
                                        ? "contained"
                                        : i % 5 === 1
                                          ? "contained"
                                          : i % 5 === 2
                                            ? "outlined"
                                            : i % 5 === 3
                                              ? "text"
                                              : "contained"
                                }
                                color={i % 5 === 1 ? "secondary" : "primary"}
                                onClick={() => setClickCount((n) => n + 1)}
                            >
                                Action {i}
                            </Button>
                        ))}
                    </Box>
                )}

                {tab === "controls" && (
                    <Stack spacing={2}>
                        <Box>
                            <Button
                                data-testid="toggle-all-switches"
                                variant="contained"
                                onClick={() => setSwitches((prev) => prev.map((v) => !v))}
                            >
                                Toggle All Switches
                            </Button>
                        </Box>
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 1.5 }}>
                            {CLIENT_SWITCH_INDICES.map((i) => (
                                <FormControlLabel
                                    key={i}
                                    label={`Option ${i}`}
                                    control={
                                        <Switch
                                            checked={switches[i]}
                                            onChange={(e) =>
                                                setSwitches((prev) => {
                                                    const next = prev.slice();
                                                    next[i] = e.target.checked;
                                                    return next;
                                                })
                                            }
                                        />
                                    }
                                />
                            ))}
                        </Box>
                    </Stack>
                )}
            </Stack>
        </Box>
    );
}
