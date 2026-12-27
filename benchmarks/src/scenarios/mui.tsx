import {
    Avatar,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    CardHeader,
    Chip,
    Divider,
    Link,
    Stack,
    TextField,
    Typography
} from "@mui/material";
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
        <Box sx={{ bgcolor: "background.default", color: "text.primary", minHeight: "100vh" }}>
            {/* Header */}
            <Box component="header" sx={{ borderBottom: "1px solid", borderColor: "divider", px: 3, py: 2 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ maxWidth: 1200, mx: "auto" }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Chip label="UI" size="small" variant="outlined" color="primary" />
                        <Typography fontWeight={700} fontSize={18}>
                            Acme Design
                        </Typography>
                    </Stack>
                    <Stack direction="row" spacing={3}>
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} color="text.secondary" underline="hover" variant="body2">
                                {item.label}
                            </Link>
                        ))}
                    </Stack>
                    <Stack direction="row" spacing={1.5}>
                        <Button size="small" variant="text">
                            Sign in
                        </Button>
                        <Button size="small" variant="contained">
                            Get started
                        </Button>
                    </Stack>
                </Stack>
            </Box>

            {/* Hero */}
            <Box component="section" sx={{ px: 3, py: 10, maxWidth: 1200, mx: "auto" }}>
                <Stack alignItems="center" spacing={3} sx={{ textAlign: "center" }}>
                    <Chip label="New v2.0 Benchmark Release" size="small" color="primary" />
                    <Typography variant="h2" fontWeight={700} sx={{ maxWidth: 760 }}>
                        Build fast, accessible interfaces without runtime CSS overhead
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 620, fontSize: 18 }}>
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </Typography>
                    <Stack direction="row" spacing={2}>
                        <Button size="large" variant="contained">
                            Start building
                        </Button>
                        <Button size="large" variant="outlined">
                            Read the docs
                        </Button>
                    </Stack>
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ pt: 2 }}>
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <Avatar key={name} sx={{ width: 32, height: 32, fontSize: 12 }}>
                                {initials(name)}
                            </Avatar>
                        ))}
                        <Typography variant="body2" color="text.secondary">
                            Trusted by engineering teams worldwide
                        </Typography>
                    </Stack>
                </Stack>
            </Box>

            {/* Stats */}
            <Box component="section" sx={{ px: 3, py: 6, borderTop: "1px solid", borderBottom: "1px solid", borderColor: "divider", bgcolor: "grey.50" }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 3, maxWidth: 1200, mx: "auto" }}>
                    {STATS.map((stat) => (
                        <Box key={stat.label} sx={{ bgcolor: "background.paper", border: "1px solid", borderColor: "divider", p: 2.5, borderRadius: 2 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                {stat.label}
                            </Typography>
                            <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>
                                {stat.value}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {stat.detail}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>

            {/* Features */}
            <Box component="section" id="features" sx={{ px: 3, py: 8, maxWidth: 1200, mx: "auto" }}>
                <Stack alignItems="flex-start" spacing={1} sx={{ mb: 4 }}>
                    <Chip label="Features" size="small" color="secondary" />
                    <Typography variant="h4" fontWeight={700}>
                        Engineered for server-side performance
                    </Typography>
                    <Typography color="text.secondary">
                        Every primitive compiles to clean semantic markup and static styles.
                    </Typography>
                </Stack>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 3 }}>
                    {FEATURES.map((feature) => (
                        <Card key={feature.title} variant="outlined">
                            <CardHeader
                                title={
                                    <Stack spacing={1} alignItems="flex-start">
                                        <Chip label={feature.tag} size="small" variant="outlined" color="primary" />
                                        <Typography variant="h6" fontWeight={600}>
                                            {feature.title}
                                        </Typography>
                                    </Stack>
                                }
                                subheader={feature.description}
                            />
                            <CardContent>
                                <Divider />
                            </CardContent>
                            <CardActions>
                                <Button size="small" variant="text">
                                    Learn more
                                </Button>
                            </CardActions>
                        </Card>
                    ))}
                </Box>
            </Box>

            {/* Pricing */}
            <Box component="section" id="pricing" sx={{ px: 3, py: 8, maxWidth: 1200, mx: "auto" }}>
                <Stack alignItems="center" spacing={1} sx={{ mb: 5, textAlign: "center" }}>
                    <Chip label="Pricing" size="small" color="primary" />
                    <Typography variant="h4" fontWeight={700}>
                        Simple, transparent plans
                    </Typography>
                    <Typography color="text.secondary">Start free and scale when your team grows.</Typography>
                </Stack>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 3 }}>
                    {PRICING_TIERS.map((tier) => (
                        <Card key={tier.name} variant={tier.featured ? "elevation" : "outlined"} elevation={tier.featured ? 4 : 0}>
                            <CardHeader
                                title={
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Typography variant="h6" fontWeight={600}>
                                            {tier.name}
                                        </Typography>
                                        <Chip
                                            label={tier.badge}
                                            size="small"
                                            color={tier.featured ? "primary" : "default"}
                                            variant={tier.featured ? "filled" : "outlined"}
                                        />
                                    </Stack>
                                }
                                subheader={
                                    <Box sx={{ mt: 1 }}>
                                        <Typography variant="h3" fontWeight={700} color="text.primary">
                                            {tier.price}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                            {tier.description}
                                        </Typography>
                                    </Box>
                                }
                            />
                            <CardContent>
                                <Divider />
                                <Stack spacing={1} sx={{ pt: 2 }}>
                                    {tier.perks.map((perk) => (
                                        <Typography key={perk} variant="body2" color="text.secondary">
                                            • {perk}
                                        </Typography>
                                    ))}
                                </Stack>
                            </CardContent>
                            <CardActions sx={{ px: 2, pb: 2 }}>
                                <Button
                                    fullWidth
                                    size="medium"
                                    variant={tier.featured ? "contained" : "outlined"}
                                >
                                    {tier.cta}
                                </Button>
                            </CardActions>
                        </Card>
                    ))}
                </Box>
            </Box>

            {/* Waitlist CTA */}
            <Box component="section" sx={{ px: 3, py: 8, maxWidth: 1200, mx: "auto" }}>
                <Box sx={{ bgcolor: "background.paper", border: "1px solid", borderColor: "divider", p: 5, borderRadius: 2, textAlign: "center" }}>
                    <Stack spacing={2} alignItems="center">
                        <Typography variant="h4" fontWeight={700}>
                            Stay in the loop
                        </Typography>
                        <Typography color="text.secondary" sx={{ maxWidth: 500 }}>
                            Get updates when new components and benchmark reports land.
                        </Typography>
                        <Stack direction="row" spacing={1.5} sx={{ width: "100%", maxWidth: 420 }}>
                            <TextField placeholder="you@company.com" type="email" size="small" fullWidth />
                            <Button variant="contained">Subscribe</Button>
                        </Stack>
                    </Stack>
                </Box>
            </Box>

            {/* Footer */}
            <Box component="footer" sx={{ px: 3, py: 4, maxWidth: 1200, mx: "auto" }}>
                <Divider />
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ pt: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                        © 2026 Acme Design. Internal SSR benchmark fixture.
                    </Typography>
                    <Stack direction="row" spacing={2}>
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} color="text.secondary" underline="hover" variant="body2">
                                {item.label}
                            </Link>
                        ))}
                    </Stack>
                </Stack>
            </Box>
        </Box>
    );
}

function StyledBoxItem({ index }: { index: number }) {
    switch (index % 10) {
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

export function Boxes1000() {
    return (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1.5, p: 2 }}>
            {BOX_INDICES.map((i) => (
                <StyledBoxItem key={i} index={i} />
            ))}
        </Box>
    );
}

function StyledButtonItem({ index }: { index: number }) {
    switch (index % 5) {
        case 0:
            return <Button variant="contained" color="primary" size="small">Action {index}</Button>;
        case 1:
            return <Button variant="contained" color="secondary" size="medium">Action {index}</Button>;
        case 2:
            return <Button variant="outlined" size="small">Action {index}</Button>;
        case 3:
            return <Button variant="text" size="medium">Action {index}</Button>;
        default:
            return <Button variant="contained" size="large">Action {index}</Button>;
    }
}

export function Buttons1000() {
    return (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, p: 2 }}>
            {BUTTON_INDICES.map((i) => (
                <StyledButtonItem key={i} index={i} />
            ))}
        </Box>
    );
}

export function Cards200() {
    return (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2, p: 2 }}>
            {CARD_INDICES.map((i) => (
                <Card key={i} variant={i % 2 === 0 ? "outlined" : "elevation"} elevation={i % 2 === 0 ? 0 : 2}>
                    <CardHeader
                        title={
                            <Stack spacing={0.5} alignItems="flex-start">
                                <Chip label={`Tag ${i % 5}`} size="small" variant="outlined" color={i % 3 === 0 ? "primary" : "secondary"} />
                                <Typography variant="subtitle1" fontWeight={600}>
                                    Card {i}
                                </Typography>
                            </Stack>
                        }
                        subheader={`Summary description for item ${i}.`}
                    />
                    <CardContent>
                        <Typography variant="body2" color="text.secondary">
                            Detailed body copy for benchmark card number {i}.
                        </Typography>
                    </CardContent>
                    <CardActions>
                        <Button size="small" variant={i % 2 === 0 ? "contained" : "outlined"}>
                            Open
                        </Button>
                    </CardActions>
                </Card>
            ))}
        </Box>
    );
}
