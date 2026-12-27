"use client";

import { useCallback, useEffect, useRef } from "react";
import { useCallbackRef } from "./use-callback-ref";

type Target = EventTarget | null | (() => EventTarget | null);
type Options =
    | boolean
    | (AddEventListenerOptions & {
          fireOnMount?: boolean;
      });

export function useEventListener<K extends keyof DocumentEventMap>(
    event: K,
    handler?: (event: DocumentEventMap[K]) => void,
    target?: Target,
    options?: Options
): VoidFunction;
export function useEventListener<K extends keyof WindowEventMap>(
    event: K,
    handler?: (event: WindowEventMap[K]) => void,
    target?: Target,
    options?: Options
): VoidFunction;
export function useEventListener<K extends keyof GlobalEventHandlersEventMap>(
    event: K,
    handler?: (event: GlobalEventHandlersEventMap[K]) => void,
    target?: Target,
    options?: Options
): VoidFunction;
export function useEventListener(
    event: string,
    handler: ((event: Event) => void) | undefined,
    target: Target = null,
    options?: Options
) {
    const listener = useCallbackRef(handler);
    const hasHandler = Boolean(handler);

    const targetRef = useRef(target);
    targetRef.current = target;
    const staticTarget = typeof target === "function" ? undefined : target;

    const isOptionsObj = typeof options === "object" && options !== null;
    const capture = typeof options === "boolean" ? options : options?.capture;
    const passive = isOptionsObj ? options.passive : undefined;
    const once = isOptionsObj ? options.once : undefined;
    const signal = isOptionsObj ? options.signal : undefined;
    const fireOnMount = isOptionsObj ? options.fireOnMount : undefined;

    const attachedRef = useRef<{
        node: EventTarget;
        event: string;
        options: AddEventListenerOptions | boolean | undefined;
    } | null>(null);
    const firedForRef = useRef<{ node: EventTarget; event: string } | null>(null);

    useEffect(() => {
        if (typeof document === "undefined") return;
        const currentTarget = targetRef.current;
        const node =
            typeof currentTarget === "function" ? currentTarget() : (staticTarget ?? document);

        if (!hasHandler || !node) return;

        const listenerOptions: AddEventListenerOptions | boolean | undefined =
            typeof options === "boolean"
                ? capture
                : isOptionsObj
                  ? { capture, passive, once, signal }
                  : undefined;

        /**
         * Some folks would like to fire the event on mount, for example to set the scroll state.
         * This is unsafe, use only when not using `event` argument.
         */
        if (
            fireOnMount &&
            (firedForRef.current?.node !== node || firedForRef.current?.event !== event)
        ) {
            firedForRef.current = { node, event };
            listener(new Event(event));
        }

        node.addEventListener(event, listener, listenerOptions);
        attachedRef.current = { node, event, options: listenerOptions };
        return () => {
            node.removeEventListener(event, listener, listenerOptions);
            if (attachedRef.current?.node === node && attachedRef.current?.event === event) {
                attachedRef.current = null;
            }
        };
        // biome-ignore lint/correctness/useExhaustiveDependencies: options decomposed into primitive deps
    }, [event, hasHandler, staticTarget, capture, passive, once, signal, fireOnMount, listener]);

    return useCallback(() => {
        if (typeof document === "undefined") return;
        const attached = attachedRef.current;
        if (attached) {
            attached.node.removeEventListener(attached.event, listener, attached.options);
            attachedRef.current = null;
        }
    }, [listener]);
}
