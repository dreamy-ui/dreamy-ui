import { ConfigProvider } from "antd";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { App } from "./antd";

const rootEl = document.getElementById("root")!;
const t0 = performance.now();
flushSync(() => {
    createRoot(rootEl).render(
        <ConfigProvider>
            <App />
        </ConfigProvider>
    );
});
(window as any).__benchMountMs = performance.now() - t0;
