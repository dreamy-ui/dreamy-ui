import { mergeRefs } from "@/hooks/use-merge-refs";
import { createContext } from "@/provider";
import {
	type PropGetter,
	ariaAttr,
	callAllHandlers,
	dataAttr,
	omitDreamyProps
} from "@/utils";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

export interface UserFeedbackProps {
	/**
	 * If `true`, the form control will be required. This has 2 side effects:
	 * - The `FormLabel` will show a required indicator
	 * - The form element (e.g, Input) will have `aria-required` set to `true`
	 *
	 * @default false
	 */
	isRequired?: boolean;
	/**
	 * If `true`, the form control will be disabled. This has 2 side effects:
	 * - The `FormLabel` will have `data-disabled` attribute
	 * - The form element (e.g, Input) will be disabled
	 *
	 * @default false
	 */
	isDisabled?: boolean;
	/**
	 * If `true`, the form control will be invalid. This has 2 side effects:
	 * - The `FormLabel` and `FormErrorIcon` will have `data-invalid` set to `true`
	 * - The form element (e.g, Input) will have `aria-invalid` set to `true`
	 *
	 * @default false
	 */
	isInvalid?: boolean;
	/**
	 * If `true`, the form control will be readonly
	 *
	 * @default false
	 */
	isReadOnly?: boolean;
}

interface FieldContext extends UserFeedbackProps {
	/**
	 * The label text used to inform users as to what information is
	 * requested for a text field.
	 */
	label?: string;
	/**
	 * The custom `id` to use for the form control. This is passed directly to the form element (e.g, Input).
	 * - The form element (e.g. Input) gets the `id`
	 * - The form label id: `form-label-${id}`
	 * - The form error text id: `form-error-text-${id}`
	 * - The form hint id: `form-hint-${id}`
	 */
	id?: string;
}

export type FieldProviderContext = Omit<
	ReturnType<typeof useFieldProvider>,
	"getRootProps" | "htmlProps"
>;

export const [FieldProvider, useFieldContext] = createContext<FieldProviderContext>({
	strict: false,
	name: "FieldContext"
});

export function useFieldProvider(props: FieldContext) {
	const {
		id: idProp,
		label: _label,
		isRequired,
		isInvalid,
		isDisabled,
		isReadOnly,
		...htmlProps
	} = props;

	// Generate all the required ids
	const uuid = useId();
	const id = idProp || `field-${uuid}`;

	const labelId = `${id}-label`;
	const feedbackId = `${id}-feedback`;
	const hintId = `${id}-hint`;

	/**
	 * Track whether the `FormErrorMessage` has been rendered.
	 * We use this to append its id the `aria-describedby` of the `input`.
	 */
	const [hasFeedbackText, setHasFeedbackText] = useState(false);

	/**
	 * Track whether the `FormHint` has been rendered.
	 * We use this to append its id the `aria-describedby` of the `input`.
	 */
	const [hasHint, setHasHint] = useState(false);

	// Track whether the form element (e.g, `input`) has focus.
	const [isFocused, setFocus] = useState(false);

	const htmlPropsRef = useRef(htmlProps);
	htmlPropsRef.current = htmlProps;

	const isMountedRef = useRef(true);
	useEffect(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
		};
	}, []);

	const hintNodeRef = useRef<HTMLElement | null>(null);
	const feedbackNodeRef = useRef<HTMLElement | null>(null);

	const hintRefCallback = useCallback((node: HTMLElement | null) => {
		hintNodeRef.current = node;
		if (node) {
			setHasHint(true);
			return;
		}
		// Defer clearing so a re-created mergeRefs detach+attach in the same commit
		// does not trigger a setHasHint(false) -> setHasHint(true) render loop.
		queueMicrotask(() => {
			if (isMountedRef.current && !hintNodeRef.current?.isConnected) {
				setHasHint(false);
			}
		});
	}, []);

	const feedbackRefCallback = useCallback((node: HTMLElement | null) => {
		feedbackNodeRef.current = node;
		if (node) {
			setHasFeedbackText(true);
			return;
		}
		queueMicrotask(() => {
			if (isMountedRef.current && !feedbackNodeRef.current?.isConnected) {
				setHasFeedbackText(false);
			}
		});
	}, []);

	const onFocus = useCallback(() => setFocus(true), []);
	const onBlur = useCallback(() => setFocus(false), []);

	const getHintProps = useCallback<PropGetter>(
		(props = {}) => {
			const { ref, id: propsId, ...rest } = props;
			return {
				...rest,
				id: propsId !== undefined ? propsId : hintId,
				/**
				 * Notify the field context when the hint is rendered on screen,
				 * so we can apply the correct `aria-describedby` to the field (e.g. input, textarea).
				 */
				ref: ref ? mergeRefs(ref, hintRefCallback) : hintRefCallback
			};
		},
		[hintId, hintRefCallback]
	);

	const getLabelProps = useCallback<PropGetter>(
		(props = {}) => {
			const { ref, id: propsId, htmlFor: propsHtmlFor, ...rest } = props;
			return {
				...rest,
				ref,
				"data-focus": dataAttr(isFocused),
				"data-disabled": dataAttr(isDisabled),
				"data-invalid": dataAttr(isInvalid),
				"data-readonly": dataAttr(isReadOnly),
				id: propsId !== undefined ? propsId : labelId,
				htmlFor: propsHtmlFor !== undefined ? propsHtmlFor : id
			};
		},
		[id, isDisabled, isFocused, isInvalid, isReadOnly, labelId]
	);

	const getErrorMessageProps = useCallback<PropGetter>(
		(props = {}) => {
			const { ref, id: propsId, ...rest } = props;
			return {
				...rest,
				id: propsId !== undefined ? propsId : feedbackId,
				/**
				 * Notify the field context when the error message is rendered on screen,
				 * so we can apply the correct `aria-describedby` to the field (e.g. input, textarea).
				 */
				ref: ref ? mergeRefs(ref, feedbackRefCallback) : feedbackRefCallback,
				"aria-live": "polite" as const
			};
		},
		[feedbackId, feedbackRefCallback]
	);

	const getRootProps = useCallback<PropGetter>(
		(props = {}) => {
			const { ref, ...rest } = props;
			return {
				...rest,
				...htmlPropsRef.current,
				ref,
				role: "group",
				"data-focus": dataAttr(isFocused),
				"data-disabled": dataAttr(isDisabled),
				"data-invalid": dataAttr(isInvalid),
				"data-readonly": dataAttr(isReadOnly)
			};
		},
		[isDisabled, isFocused, isInvalid, isReadOnly]
	);

	const getRequiredIndicatorProps = useCallback<PropGetter>(
		(props = {}) => {
			const { ref, children, ...rest } = props;
			return {
				...rest,
				ref,
				role: "presentation",
				"aria-hidden": true,
				children: children || "*"
			};
		},
		[]
	);

	return useMemo(
		() => ({
			isRequired: !!isRequired,
			isInvalid: !!isInvalid,
			isReadOnly: !!isReadOnly,
			isDisabled: !!isDisabled,
			isFocused: !!isFocused,
			onFocus,
			onBlur,
			hasFeedbackText,
			setHasFeedbackText,
			hasHint,
			setHasHint,
			id,
			labelId,
			feedbackId,
			hintId,
			htmlProps,
			getHintProps,
			getErrorMessageProps,
			getRootProps,
			getLabelProps,
			getRequiredIndicatorProps
		}),
		// htmlProps is intentionally omitted from deps because getRootProps reads htmlPropsRef.
		// biome-ignore lint/correctness/useExhaustiveDependencies: htmlProps is read via ref in getRootProps
		[
			isRequired,
			isInvalid,
			isReadOnly,
			isDisabled,
			isFocused,
			onFocus,
			onBlur,
			hasFeedbackText,
			hasHint,
			id,
			labelId,
			feedbackId,
			hintId,
			getHintProps,
			getErrorMessageProps,
			getRootProps,
			getLabelProps,
			getRequiredIndicatorProps
		]
	);
}

export interface UseFieldProps<T extends HTMLElement>
	extends UserFeedbackProps,
		React.AriaAttributes {
	/**
	 * Custom id for the field control. Used to wire label, hint, and error message ids.
	 */
	id?: string;
	/**
	 * Focus handler for the underlying form control.
	 */
	onFocus?: React.FocusEventHandler<T>;
	/**
	 * Blur handler for the underlying form control.
	 */
	onBlur?: React.FocusEventHandler<T>;
	/**
	 * Native `disabled` attribute. Prefer `isDisabled` for Dreamy feedback props.
	 *
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * Native `readOnly` attribute. Prefer `isReadOnly` for Dreamy feedback props.
	 *
	 * @default false
	 */
	readOnly?: boolean;
	/**
	 * Native `required` attribute. Prefer `isRequired` for Dreamy feedback props.
	 *
	 * @default false
	 */
	required?: boolean;
	/**
	 * Id(s) of element(s) that describe the field (hint and/or error text).
	 */
	"aria-describedby"?: string;
}

/**
 * React hook that provides the props that should be spread on to
 * input fields (`input`, `select`, `textarea`, etc.).
 *
 * Returned props are DOM-safe: proprietary Dreamy props (`isInvalid`,
 * `onChangeValue`, etc.) are stripped. Use `aria-*` / `data-*` and native
 * `disabled` / `required` / `readOnly` instead.
 *
 * For boolean feedback flags in headless hooks, use {@link useFieldProps}.
 *
 * @internal
 */
export function useField<T extends HTMLElement>(props: UseFieldProps<T>) {
	const { isDisabled, isInvalid, isReadOnly, isRequired, ...rest } = useFieldProps(props);

	return {
		...omitDreamyProps(rest),
		disabled: isDisabled,
		readOnly: isReadOnly,
		required: isRequired,
		"aria-invalid": ariaAttr(isInvalid),
		"aria-required": ariaAttr(isRequired),
		"aria-readonly": ariaAttr(isReadOnly),
		"data-invalid": dataAttr(isInvalid),
		"data-required": dataAttr(isRequired),
		"data-readonly": dataAttr(isReadOnly)
	};
}

/**
 * Resolves field feedback state from props + Field context.
 *
 * Returns `is*` flags for headless composition. Do not spread the result onto
 * DOM nodes — use {@link useField} for that.
 *
 * @internal
 */
export function useFieldProps<T extends HTMLElement>(props: UseFieldProps<T>) {
	const field = useFieldContext();

	const {
		id,
		disabled,
		readOnly,
		required,
		isRequired,
		isInvalid,
		isReadOnly,
		isDisabled,
		onFocus,
		onBlur,
		...rest
	} = props;

	const labelIds: string[] = props["aria-describedby"] ? [props["aria-describedby"]] : [];

	// Error message must be described first in all scenarios.
	if (field?.hasFeedbackText && field?.isInvalid) {
		labelIds.push(field.feedbackId);
	}

	if (field?.hasHint) {
		labelIds.push(field.hintId);
	}

	const ariaInvalid = rest["aria-invalid"];
	const dataInvalid = (rest as Record<string, unknown>)["data-invalid"];
	const hasExplicitInvalid = ariaInvalid !== undefined || dataInvalid !== undefined;
	const invalidFromAttributes =
		(dataInvalid !== undefined && dataInvalid !== false && dataInvalid !== "false") ||
		(ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== "false");
	const resolvedInvalid = hasExplicitInvalid
		? invalidFromAttributes
		: isInvalid ?? field?.isInvalid;

	return {
		...omitDreamyProps(rest),
		"aria-describedby": labelIds.join(" ") || undefined,
		id: id ?? field?.id,
		isDisabled: disabled ?? isDisabled ?? field?.isDisabled,
		isReadOnly: readOnly ?? isReadOnly ?? field?.isReadOnly,
		isRequired: required ?? isRequired ?? field?.isRequired,
		isInvalid: resolvedInvalid,
		onFocus: callAllHandlers(field?.onFocus, onFocus),
		onBlur: callAllHandlers(field?.onBlur, onBlur)
	};
}
