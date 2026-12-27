export function getRef(child: React.ReactElement | null | undefined) {
    if (!child || typeof child !== "object") return null;
    const props = (child as { props?: unknown }).props;
    if (props && typeof props === "object" && "ref" in props) {
        return (props as { ref: React.Ref<unknown> }).ref;
    }
    if ("ref" in child) return (child as { ref?: React.Ref<unknown> }).ref ?? null;
    return null;
}

type PossibleRef<T> = React.Ref<T> | unknown | undefined;

export function setRef<T>(ref: PossibleRef<T>, value: T) {
    if (typeof ref === "function") {
        return ref(value);
    }
    if (ref !== null && ref !== undefined) {
        (ref as React.MutableRefObject<T>).current = value;
    }
    return undefined;
}

export function composeRefs<T>(...refs: PossibleRef<T>[]) {
    return (node: T) => {
        const entries = refs
            .filter((ref) => ref != null)
            .map((ref) => ({
                ref,
                cleanup: setRef(ref, node)
            }));

        if (entries.some((entry) => typeof entry.cleanup === "function")) {
            return () => {
                for (const { ref, cleanup } of entries) {
                    if (typeof cleanup === "function") {
                        cleanup();
                    } else if (typeof ref === "function") {
                        ref(null);
                    } else {
                        (ref as React.MutableRefObject<T | null>).current = null;
                    }
                }
            };
        }

        return undefined;
    };
}
