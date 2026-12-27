import {
    isContentEditableElement,
    isDisabledElement,
    isHTMLElement,
    isHiddenElement
} from "./is-element";
import { getOwnerDocument, getOwnerWindow } from "./owner";

export const hasDisplayNone = (element: HTMLElement) =>
    getOwnerWindow(element).getComputedStyle(element).display === "none";

export const hasTabIndex = (element: HTMLElement) => element.hasAttribute("tabindex");

export const hasNegativeTabIndex = (element: HTMLElement) =>
    hasTabIndex(element) && element.tabIndex < 0;

export function hasFocusWithin(element: HTMLElement) {
    const activeElement = getOwnerDocument(element).activeElement;
    if (!activeElement) return false;
    return element.contains(activeElement);
}

export function isFocusable(element: HTMLElement) {
    if (!isHTMLElement(element) || isHiddenElement(element) || isDisabledElement(element)) {
        return false;
    }

    const { localName } = element;
    if (localName === "input" && (element as HTMLInputElement).type === "hidden") {
        return false;
    }
    const focusableTags = ["input", "select", "textarea", "button"];
    if (focusableTags.indexOf(localName) >= 0) return true;

    const others = {
        a: () => element.hasAttribute("href"),
        audio: () => element.hasAttribute("controls"),
        video: () => element.hasAttribute("controls")
    };

    if (localName in others) {
        return others[localName as keyof typeof others]();
    }

    if (isContentEditableElement(element)) return true;

    return hasTabIndex(element);
}

export function isTabbable(element?: HTMLElement | null) {
    if (!element) return false;
    return isHTMLElement(element) && isFocusable(element) && !hasNegativeTabIndex(element);
}
