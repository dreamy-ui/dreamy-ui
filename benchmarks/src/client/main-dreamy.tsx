import { DreamyProvider } from "@dreamy-ui/react";
import { domAnimation } from "motion/react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "../index.css";
import { App } from "./dreamy";

const rootEl = document.getElementById("root")!;
const t0 = performance.now();
flushSync(() => {
    createRoot(rootEl).render(
        <DreamyProvider colorMode="light" motionFeatures={domAnimation}>
            <App />
        </DreamyProvider>
    );
});
(window as any).__benchMountMs = performance.now() - t0;
