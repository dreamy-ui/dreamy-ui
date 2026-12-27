import type { FocusableElement } from "./types";

export function isHTMLElement(el: any): el is HTMLElement {
    if (el == null || typeof el !== "object" || !("nodeType" in el) || el.nodeType !== 1) {
        return false;
    }
    const win = el.ownerDocument?.defaultView;
    if (win?.HTMLElement) {
        return el instanceof win.HTMLElement;
    }
    return el.namespaceURI !== "http://www.w3.org/2000/svg";
}

export function isBrowser() {
    return Boolean(globalThis?.document);
}

export function isInputElement(element: FocusableElement): element is HTMLInputElement {
    return isHTMLElement(element) && element.localName === "input" && "select" in element;
}

export function isActiveElement(element: FocusableElement) {
    const doc = isHTMLElement(element) ? element.ownerDocument : document;
    return doc.activeElement === (element as HTMLElement);
}

export function isHiddenElement(element: HTMLElement) {
    if (element.parentElement && isHiddenElement(element.parentElement)) return true;
    return element.hidden;
}

export function isContentEditableElement(element: HTMLElement) {
    const value = element.getAttribute("contenteditable");
    return value !== "false" && value != null;
}

export function isDisabledElement(element: HTMLElement) {
    if (element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true") {
        return true;
    }
    if ("disabled" in element && Boolean((element as HTMLButtonElement).disabled)) {
        return true;
    }
    try {
        if (typeof element.matches === "function" && element.matches(":disabled")) {
            return true;
        }
    } catch {
        // ignore unsupported selector engines
    }
    return false;
}
