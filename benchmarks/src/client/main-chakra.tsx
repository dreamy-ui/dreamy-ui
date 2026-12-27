import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { App } from "./chakra";

const rootEl = document.getElementById("root")!;
const t0 = performance.now();
flushSync(() => {
    createRoot(rootEl).render(
        <ChakraProvider value={defaultSystem}>
            <App />
        </ChakraProvider>
    );
});
(window as any).__benchMountMs = performance.now() - t0;
