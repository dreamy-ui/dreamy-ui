import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { App } from "./plain";

const rootEl = document.getElementById("root")!;
const t0 = performance.now();
flushSync(() => {
    createRoot(rootEl).render(<App />);
});
(window as any).__benchMountMs = performance.now() - t0;
