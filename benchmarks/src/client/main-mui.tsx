import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { App } from "./mui";

const theme = createTheme();
const rootEl = document.getElementById("root")!;
const t0 = performance.now();
flushSync(() => {
    createRoot(rootEl).render(
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <App />
        </ThemeProvider>
    );
});
(window as any).__benchMountMs = performance.now() - t0;
