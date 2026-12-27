import { mergeRefs } from "@/hooks/use-merge-refs";
import { createContext } from "@/provider/create-context";
import type { PropGetter } from "@/utils";
import { callAllHandlers } from "@/utils";
import { dataAttr } from "@/utils/attr";
import {
	type ReactNode,
	isValidElement,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState
} from "react";

export interface SnippetContextValue {
	bodyContent: ReactNode;
	setBodyContent: (content: ReactNode) => void;
	codeString: string | undefined;
	setCodeString: (value: string | undefined) => void;
	copy: (value?: string) => void;
	copied: boolean;
	error?: Error | null;
	resetCopied: () => void;
	onCopy?: (value: string) => void;
	disableCopy: boolean;
	setPreElement?: (el: HTMLPreElement | null) => void;
}

export const [SnippetProvider, useSnippetContext] = createContext<SnippetContextValue>({
	name: "SnippetContext",
	hookName: "useSnippetContext",
	providerName: "Snippet.Root"
});

export interface UseSnippetRootProps {
	/**
	 * The time in milliseconds to wait before resetting the copied state.
	 * @default 5000
	 */
	timeout?: number;
	/**
	 * Whether to disable the copy functionality.
	 * @default false
	 */
	disableCopy?: boolean;
	/**
	 * Callback when the text is copied.
	 */
	onCopy?: (value: string) => void;
}

export function useSnippetRoot(props: UseSnippetRootProps) {
	const { timeout = 5000, disableCopy = false, onCopy } = props;

	const [bodyContent, setBodyContent] = useState<ReactNode>(null);
	const [codeString, setCodeString] = useState<string | undefined>();
	const [copied, setCopied] = useState(false);
	const [error, setError] = useState<Error | null>(null);
	const preElementRef = useRef<HTMLPreElement | null>(null);
	const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const onCopyRef = useRef(onCopy);
	const isMountedRef = useRef(true);

	useEffect(() => {
		onCopyRef.current = onCopy;
	}, [onCopy]);

	const clearCopyTimeout = useCallback(() => {
		if (copyTimeoutRef.current !== null) {
			clearTimeout(copyTimeoutRef.current);
			copyTimeoutRef.current = null;
		}
	}, []);

	useEffect(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
			clearCopyTimeout();
		};
	}, [clearCopyTimeout]);

	const setPreElement = useCallback((el: HTMLPreElement | null) => {
		preElementRef.current = el;
	}, []);

	const getCopyValue = useCallback(() => {
		if (codeString !== undefined) {
			return codeString;
		}

		const domText = preElementRef.current?.textContent;
		if (domText != null && domText.length > 0) {
			return domText;
		}

		return getNodeText(bodyContent);
	}, [bodyContent, codeString]);

	const handleCopy = useCallback(
		(valueToCopy?: string) => {
			if (disableCopy) {
				return;
			}

			const nextValue = valueToCopy ?? getCopyValue();
			if (
				typeof navigator !== "undefined" &&
				navigator.clipboard &&
				typeof navigator.clipboard.writeText === "function"
			) {
				navigator.clipboard
					.writeText(nextValue)
					.then(() => {
						if (!isMountedRef.current) return;
						clearCopyTimeout();
						setError(null);
						setCopied(true);
						copyTimeoutRef.current = setTimeout(() => {
							copyTimeoutRef.current = null;
							if (isMountedRef.current) {
								setCopied(false);
							}
						}, timeout);
						onCopyRef.current?.(nextValue);
					})
					.catch((err) => {
						if (!isMountedRef.current) return;
						clearCopyTimeout();
						setCopied(false);
						setError(err instanceof Error ? err : new Error(String(err)));
					});
			} else {
				clearCopyTimeout();
				setCopied(false);
				setError(new Error("useSnippet: navigator.clipboard is not supported"));
			}
		},
		[clearCopyTimeout, disableCopy, getCopyValue, timeout]
	);

	const resetCopied = useCallback(() => {
		clearCopyTimeout();
		setCopied(false);
		setError(null);
	}, [clearCopyTimeout]);

	const getRootProps = useCallback<PropGetter>((props = {}) => props, []);

	const context = useMemo<SnippetContextValue>(
		() => ({
			bodyContent,
			setBodyContent,
			codeString,
			setCodeString,
			copy: handleCopy,
			copied,
			error,
			resetCopied,
			onCopy,
			disableCopy,
			setPreElement
		}),
		[
			bodyContent,
			codeString,
			handleCopy,
			copied,
			error,
			resetCopied,
			onCopy,
			disableCopy,
			setPreElement
		]
	);

	return {
		context,
		getRootProps
	};
}

export function useSnippetHeader() {
	const { copy, copied, disableCopy } = useSnippetContext();

	const getHeaderProps = useCallback<PropGetter>(
		(props = {}) => ({
			...props,
			"aria-label": props["aria-label"] ?? "Snippet"
		}),
		[]
	);

	const getCopyButtonProps = useCallback<PropGetter>(
		(props = {}) => ({
			...props,
			"aria-label": props["aria-label"] ?? (copied ? "Copied" : "Copy"),
			"data-copied": dataAttr(copied),
			"data-part": "copy",
			onClick: callAllHandlers(props.onClick, () => copy())
		}),
		[copied, copy]
	);

	return {
		copied,
		disableCopy,
		getHeaderProps,
		getCopyButtonProps
	};
}

export interface UseSnippetBodyProps {
	/**
	 * The code string to copy. If provided, it will be copied instead of the rendered children.
	 */
	codeString?: string;
	/**
	 * Fallback content to display and copy when `codeString` is not provided.
	 */
	children?: ReactNode;
}

export function useSnippetBody(props: UseSnippetBodyProps) {
	const { codeString, children } = props;
	const preRef = useRef<HTMLPreElement>(null);

	const { setBodyContent, setCodeString, setPreElement } = useSnippetContext();

	const extractedText = getNodeText(children);
	useEffect(() => {
		// Store extracted primitive text so inline JSX element re-creation does not
		// trigger redundant Snippet.Root context updates; DOM textContent is read
		// directly from `preRef` on copy to support custom component children.
		setBodyContent(extractedText || null);
	}, [extractedText, setBodyContent]);

	useEffect(() => {
		setCodeString(codeString);
		return () => setCodeString(undefined);
	}, [codeString, setCodeString]);

	const preRefCallback = useCallback(
		(node: HTMLPreElement | null) => {
			preRef.current = node;
			setPreElement?.(node);
		},
		[setPreElement]
	);

	const getBodyProps = useCallback<PropGetter>((props = {}) => props, []);

	const getPreProps = useCallback<PropGetter>(
		(props = {}) => ({
			...props,
			"data-part": "pre",
			ref: props.ref ? mergeRefs(props.ref, preRefCallback) : preRefCallback,
			tabIndex: props.tabIndex ?? 0
		}),
		[preRefCallback]
	);

	return {
		children,
		getBodyProps,
		getPreProps
	};
}

function getNodeText(node: ReactNode): string {
	if (node == null || typeof node === "boolean") {
		return "";
	}

	if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") {
		return String(node);
	}

	if (Array.isArray(node)) {
		return node.map(getNodeText).join("");
	}

	if (isValidElement<{ children?: ReactNode }>(node)) {
		return getNodeText(node.props.children);
	}

	return "";
}

export type UseSnippetRootReturn = ReturnType<typeof useSnippetRoot>;
export type UseSnippetHeaderReturn = ReturnType<typeof useSnippetHeader>;
export type UseSnippetBodyReturn = ReturnType<typeof useSnippetBody>;
