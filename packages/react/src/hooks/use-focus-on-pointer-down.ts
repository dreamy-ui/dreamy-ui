import { useCallback } from "react";
import { isHTMLElement } from "../utils/is-element";
import { isFocusable } from "../utils/tabbable";
import { useEventListener } from "./use-event-listener";

export interface UseFocusOnMouseDownProps {
	/**
	 * If `true`, pointer-down focus polyfill is enabled (Safari).
	 *
	 * @default false
	 */
	enabled?: boolean;
	/**
	 * Ref to the element that should receive focus.
	 */
	ref: React.RefObject<HTMLElement | null>;
	/**
	 * Additional elements that should not steal focus when pressed.
	 */
	elements?: Array<React.RefObject<HTMLElement | null> | HTMLElement | null | undefined>;
}

function isRefObject(val: unknown): val is { current: HTMLElement | null } {
	return val != null && typeof val === "object" && "current" in val;
}

const isDom = () => typeof window !== "undefined";
function getPlatform() {
	const agent = (navigator as any).userAgentData;
	return agent?.platform ?? navigator.platform;
}
const vn = (v: RegExp) => isDom() && v.test(navigator.vendor);
const pt = (v: RegExp) => isDom() && v.test(getPlatform());
const isApple = () => pt(/mac|iphone|ipad|ipod/i);
const isSafari = () => isApple() && vn(/apple/i);

/**
 * Polyfill to get `relatedTarget` working correctly consistently
 * across all browsers.
 *
 * It ensures that elements receives focus on pointer down if
 * it's not the active element.
 *
 * @internal
 */
export function useFocusOnPointerDown(props: UseFocusOnMouseDownProps) {
	const { ref, elements, enabled } = props;

	const doc = useCallback(() => ref.current?.ownerDocument ?? document, [ref]);

	useEventListener(
		"pointerdown",
		(event) => {
			if (!isSafari() || !enabled) return;
			const target = event.target;
			if (!isHTMLElement(target) || !isFocusable(target)) return;

			const els = elements ?? [ref];
			const isValidTarget = els.some((elementOrRef) => {
				if (!elementOrRef) return false;
				const el = isRefObject(elementOrRef) ? elementOrRef.current : elementOrRef;
				return el?.contains(target) || el === target;
			});

			if (doc().activeElement !== target && isValidTarget) {
				event.preventDefault();
				target.focus();
			}
		},
		doc
	);
}
