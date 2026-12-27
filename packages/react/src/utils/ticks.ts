export function nextTick(cb: () => any): () => void {
    if (typeof requestAnimationFrame === "undefined") {
        const timer = setTimeout(cb, 0);
        return () => clearTimeout(timer);
    }

    let done = false;
    let raf1 = 0;
    let raf2 = 0;

    const run = () => {
        if (done) return;
        done = true;
        clearTimeout(fallback);
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
        cb();
    };

    const fallback = setTimeout(run, 100);
    raf1 = requestAnimationFrame(() => {
        if (done) return;
        raf2 = requestAnimationFrame(run);
    });

    return () => {
        done = true;
        clearTimeout(fallback);
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
    };
}

export async function waitTillNextTick() {
    return new Promise<void>((resolve) => {
        nextTick(() => {
            resolve(undefined);
        });
    });
}
