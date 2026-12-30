"use client";

import {
    Button as UiSdkButton,
    type ButtonActionDetails,
    type ButtonOptions,
    type ButtonState
} from "@ui-sdk/react/button";
import {
    type ButtonErrorIconPart,
    type ButtonSuccessIconPart,
    dataAttr,
    defaultMotionVariants,
    isMobile,
    nextTick,
    useMotionVariants,
    useReducedMotion,
    useRipple
} from "@dreamy-ui/react";
import {
    AnimatePresence,
    type TargetAndTransition,
    type Variants,
    m,
    useIsPresent
} from "motion/react";
import {
    Fragment,
    cloneElement,
    isValidElement,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    type ComponentProps,
    type ReactElement
} from "react";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type ButtonVariantProps, button } from "styled-system/recipes";
import { Ripple } from "../ripple";
import { Span } from "../span";
import { Spinner } from "../spinner";

export type { ButtonActionDetails, ButtonOptions, ButtonState };

const StyledButton = dreamy(UiSdkButton, button);

type ButtonStatus = "idle" | "loading" | "success" | "error";

function resolveScalarKeyframe(
    target: TargetAndTransition | undefined,
    key: "y" | "opacity",
    fallback: string | number
): string | number {
    const value = target?.[key];
    return typeof value === "string" || typeof value === "number" ? value : fallback;
}

function createButtonContentVariants(variants: Variants): Variants {
    const initialTarget =
        typeof variants.initial === "object" && variants.initial !== null
            ? (variants.initial as TargetAndTransition)
            : undefined;
    const animateTarget =
        typeof variants.animate === "object" && variants.animate !== null
            ? (variants.animate as TargetAndTransition)
            : undefined;
    const fromY = resolveScalarKeyframe(initialTarget, "y", "-100%");
    const toY = resolveScalarKeyframe(animateTarget, "y", "0%");
    const fromOpacity = resolveScalarKeyframe(initialTarget, "opacity", 0);
    const toOpacity = resolveScalarKeyframe(animateTarget, "opacity", 1);

    const reenter: TargetAndTransition = {
        ...animateTarget,
        y: [fromY, toY],
        opacity: [fromOpacity, toOpacity]
    };

    return {
        ...variants,
        reenter
    };
}

export interface UniversalButtonProps extends ButtonSpinnerOptions {
    /**
     * Transforms the button into a loading state and disables the button
     */
    isLoading?: boolean;
    /**
     * Disables the ripple effect
     */
    disableRipple?: boolean;
    /**
     * The spinner to be displayed instead of the default spinner
     */
    spinner?: React.ReactNode;
    /**
     * Transforms the button into a success state with a success background and an animated check icon.
     * `isLoading` takes precedence when both are set.
     */
    isSuccess?: boolean;
    /**
     * The icon to be displayed instead of the default animated check icon in the success state
     */
    successIcon?: React.ReactNode;
    /**
     * Transforms the button into an error state with an error background and an animated error icon.
     * `isLoading` and `isSuccess` take precedence when multiple are set.
     */
    isError?: boolean;
    /**
     * The icon to be displayed instead of the default animated error icon in the error state
     */
    errorIcon?: React.ReactNode;
}

export interface ButtonProps
    extends Omit<HTMLDreamyProps<"button">, "onClick" | "type" | "children">,
        ButtonVariantProps,
        UniversalButtonProps {
    children?: React.ReactNode | ((state: ButtonState) => React.ReactNode);
    /**
     * Runs when the button is pressed. Return a Promise and the button stays
     * pending — `aria-busy`, `aria-disabled` and `data-pending` — until it
     * settles, and ignores further presses meanwhile.
     */
    onClick?: (event: React.MouseEvent<HTMLElement>, details: ButtonActionDetails) => unknown;
    /**
     * What a native button does in a form: `"submit"` submits it and `"reset"`
     * resets it.
     * @defaultValue "button"
     */
    type?: "button" | "submit" | "reset";
    /**
     * Keeps a disabled button in the tab order with `aria-disabled` instead of
     * the native attribute, so it can host a tooltip that says why.
     */
    focusableWhenDisabled?: boolean;
    /**
     * What screen readers hear once an async press has been pending for a
     * second.
     */
    pendingAnnouncement?: string;
    /**
     * Renders the button as another element, like a link.
     */
    render?: ComponentProps<typeof UiSdkButton>["render"];
    debug?: boolean;
    /**
     * The icon to be displayed on the right side of the button
     */
    rightIcon?: React.ReactNode;
    /**
     * The icon to be displayed on the left side of the button
     */
    leftIcon?: React.ReactNode;
    /**
     * The loading text to be displayed
     */
    loadingText?: React.ReactNode;
    /**
     * The text to be displayed next to the check icon in the success state
     */
    successText?: React.ReactNode;
    /**
     * The text to be displayed next to the error icon in the error state
     */
    errorText?: React.ReactNode;
}

/**
 * Button component — triggers an action or event.
 *
 * @see Docs https://dreamy-ui.com/docs/components/button
 *
 * @example
 * ```tsx
 * <Button>Save</Button>
 * ```
 */
export function Button({
    isLoading,
    loadingText,
    isSuccess,
    successText,
    successIcon,
    isError,
    errorText,
    errorIcon,
    rightIcon,
    leftIcon,
    children,
    disableRipple,
    spinner,
    spinnerPlacement,
    disabled,
    focusableWhenDisabled,
    pendingAnnouncement,
    render,
    debug,
    type,
    asChild,
    onClick,
    onPointerDown: onPointerDownProp,
    onPointerUp: onPointerUpProp,
    onPointerCancel: onPointerCancelProp,
    onPointerLeave: onPointerLeaveProp,
    onBlur: onBlurProp,
    scheme,
    ...rest
}: ButtonProps) {
    const isAsChild = Boolean(asChild) && isValidElement(children);
    const asChildElement = isAsChild
        ? (children as ReactElement<{ children?: React.ReactNode }>)
        : null;
    const resolvedRender =
        render ??
        (asChildElement ? cloneElement(asChildElement, { children: undefined }) : undefined);
    const resolvedChildren = asChildElement ? asChildElement.props?.children : children;
    const {
        onClick: onRippleClickHandler,
        onClear: onClearRipple,
        ripples,
        currentRipple,
        onPointerDown: onPointerDownRipple,
        onPointerUp: onPointerUpRipple,
        onPointerCancel: onPointerCancelRipple,
        onPointerLeave: onPointerLeaveRipple,
        onBlur: onBlurRipple,
        isDisabled: isDisabledRipple
    } = useRipple();

    const isDisabled = disabled || isLoading;

    const showSuccess = !!isSuccess && !isLoading;
    const showError = !!isError && !isLoading && !showSuccess;
    const status: ButtonStatus = isLoading
        ? "loading"
        : showSuccess
          ? "success"
          : showError
            ? "error"
            : "idle";
    const isStatusActive = status !== "idle";
    const hasStatusCapability =
        isStatusActive ||
        isLoading !== undefined ||
        isSuccess !== undefined ||
        isError !== undefined ||
        loadingText !== undefined ||
        successText !== undefined ||
        errorText !== undefined ||
        successIcon !== undefined ||
        errorIcon !== undefined ||
        spinner !== undefined;

    const handleClick = useCallback(
        (event: React.MouseEvent<HTMLElement>, details: ButtonActionDetails) => {
            const shouldTriggerRipple =
                !disableRipple && !isDisabled && !isDisabledRipple && !isLoading;

            try {
                return onClick?.(event, details);
            } finally {
                if (shouldTriggerRipple) {
                    if (isMobile()) {
                        onPointerDownRipple(
                            event as unknown as React.PointerEvent<HTMLButtonElement>
                        );
                        nextTick(() => {
                            onRippleClickHandler(
                                event as unknown as React.MouseEvent<HTMLButtonElement>
                            );
                        });
                    } else {
                        onRippleClickHandler(
                            event as unknown as React.MouseEvent<HTMLButtonElement>
                        );
                    }
                }
            }
        },
        [
            disableRipple,
            isDisabled,
            onClick,
            onRippleClickHandler,
            isDisabledRipple,
            onPointerDownRipple,
            isLoading
        ]
    );

    const onPointerDown = useCallback(
        (event: React.PointerEvent<HTMLButtonElement>) => {
            (onPointerDownProp as React.PointerEventHandler<HTMLButtonElement> | undefined)?.(
                event
            );
            if (
                disableRipple ||
                isDisabled ||
                isDisabledRipple ||
                isMobile() ||
                isLoading ||
                event.currentTarget.hasAttribute("data-pending") ||
                event.currentTarget.hasAttribute("data-disabled") ||
                event.currentTarget.getAttribute("aria-disabled") === "true"
            ) {
                return;
            }
            onPointerDownRipple(event);
        },
        [
            disableRipple,
            isDisabled,
            onPointerDownRipple,
            isDisabledRipple,
            onPointerDownProp,
            isLoading
        ]
    );

    const onPointerUp = useCallback(
        (event: React.PointerEvent<HTMLButtonElement>) => {
            (onPointerUpProp as React.PointerEventHandler<HTMLButtonElement> | undefined)?.(event);
            onPointerUpRipple(event);
        },
        [onPointerUpProp, onPointerUpRipple]
    );

    const onPointerCancel = useCallback(
        (event: React.PointerEvent<HTMLButtonElement>) => {
            (onPointerCancelProp as React.PointerEventHandler<HTMLButtonElement> | undefined)?.(
                event
            );
            onPointerCancelRipple(event);
        },
        [onPointerCancelProp, onPointerCancelRipple]
    );

    const onPointerLeave = useCallback(
        (event: React.PointerEvent<HTMLButtonElement>) => {
            (onPointerLeaveProp as React.PointerEventHandler<HTMLButtonElement> | undefined)?.(
                event
            );
            onPointerLeaveRipple(event);
        },
        [onPointerLeaveProp, onPointerLeaveRipple]
    );

    const onBlur = useCallback(
        (event: React.FocusEvent<HTMLButtonElement>) => {
            (onBlurProp as React.FocusEventHandler<HTMLButtonElement> | undefined)?.(event);
            onBlurRipple(event);
        },
        [onBlurProp, onBlurRipple]
    );

    const LeftIcon = leftIcon ? <ButtonIcon data-part="icon-left">{leftIcon}</ButtonIcon> : null;
    const RightIcon = rightIcon ? (
        <ButtonIcon data-part="icon-right">{rightIcon}</ButtonIcon>
    ) : null;
    const hasActiveRipples = !disableRipple && (ripples.length > 0 || currentRipple !== null);

    const renderContent = (state?: ButtonState) => {
        const content =
            typeof resolvedChildren === "function"
                ? resolvedChildren(
                      state ?? {
                          disabled: Boolean(isDisabled),
                          pending: false,
                          error: undefined
                      }
                  )
                : resolvedChildren;

        const rippleNode = hasActiveRipples ? (
            <div data-part="ripple-container">
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        position: "relative"
                    }}
                >
                    <Ripple
                        currentRipple={currentRipple}
                        onClear={onClearRipple}
                        ripples={ripples}
                    />
                </div>
            </div>
        ) : null;

        // Fast path: skip Motion hooks, AnimatePresence, and status-stack DOM
        // for static buttons that never opt into loading/success/error states.
        // Always return the same Fragment shape so starting/clearing a ripple
        // never unmounts and remounts the button's children.
        if (!hasStatusCapability) {
            return (
                <>
                    {LeftIcon}
                    {content}
                    {RightIcon}
                    {rippleNode}
                </>
            );
        }

        return (
            <>
                <ButtonStatusStack
                    content={content}
                    errorIcon={errorIcon}
                    errorText={errorText}
                    isError={showError}
                    isLoading={Boolean(isLoading)}
                    isStatusActive={isStatusActive}
                    isSuccess={showSuccess}
                    leftIcon={LeftIcon}
                    loadingText={loadingText}
                    rightIcon={RightIcon}
                    spinner={spinner}
                    spinnerPlacement={spinnerPlacement}
                    status={status}
                    successIcon={successIcon}
                    successText={successText}
                />
                {rippleNode}
            </>
        );
    };

    const childrenProp = (typeof resolvedChildren === "function"
        ? (state: ButtonState) => renderContent(state)
        : renderContent()) as unknown as React.ReactNode;

    return (
        <StyledButton
            data-error={dataAttr(showError)}
            data-loading={dataAttr(isLoading)}
            data-success={dataAttr(showSuccess)}
            debug={debug}
            disabled={isDisabled}
            focusableWhenDisabled={focusableWhenDisabled}
            pendingAnnouncement={pendingAnnouncement}
            render={resolvedRender}
            {...rest}
            aria-busy={isLoading ? true : rest["aria-busy"]}
            // Scheme compound styles would override the status colors
            scheme={showSuccess || showError ? undefined : scheme}
            onClick={handleClick}
            onBlur={onBlur}
            onPointerCancel={onPointerCancel}
            onPointerDown={onPointerDown}
            onPointerLeave={onPointerLeave}
            onPointerUp={onPointerUp}
            type={type ?? "button"}
        >
            {childrenProp}
        </StyledButton>
    );
}

interface ButtonStatusStackProps {
    status: ButtonStatus;
    isStatusActive: boolean;
    isLoading: boolean;
    isSuccess: boolean;
    isError: boolean;
    loadingText?: React.ReactNode;
    successText?: React.ReactNode;
    errorText?: React.ReactNode;
    successIcon?: React.ReactNode;
    errorIcon?: React.ReactNode;
    spinner?: React.ReactNode;
    spinnerPlacement?: "start" | "end";
    leftIcon: React.ReactNode;
    rightIcon: React.ReactNode;
    content: React.ReactNode;
}

function ButtonStatusStack({
    status,
    isStatusActive,
    isLoading,
    isSuccess: showSuccess,
    isError: showError,
    loadingText,
    successText,
    errorText,
    successIcon,
    errorIcon,
    spinner,
    spinnerPlacement,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    content
}: ButtonStatusStackProps) {
    const motionVariants = useMotionVariants();
    const reduceMotion = useReducedMotion();
    const baseContentVariants = motionVariants.buttonContent ?? defaultMotionVariants.buttonContent;
    const contentVariants = useMemo(
        () => createButtonContentVariants(baseContentVariants),
        [baseContentVariants]
    );

    const statusText = isLoading
        ? loadingText
        : showSuccess
          ? successText
          : showError
            ? errorText
            : undefined;
    const hasStatusText = statusText != null && statusText !== false && statusText !== "";

    const hasBeenStatusRef = useRef(isStatusActive);
    useEffect(() => {
        if (isStatusActive) {
            hasBeenStatusRef.current = true;
        }
    }, [isStatusActive]);

    const statusNode = isStatusActive ? (
        <>
            {isLoading && spinnerPlacement !== "end" && (
                <ButtonSpinner
                    loadingText={loadingText}
                    spinnerPlacement={spinnerPlacement}
                >
                    {spinner}
                </ButtonSpinner>
            )}

            {showSuccess && (
                <ButtonIcon
                    data-has-success-text={dataAttr(hasStatusText)}
                    data-success-icon=""
                >
                    {successIcon ?? <ButtonSuccessCheckIcon />}
                </ButtonIcon>
            )}

            {showError && (
                <ButtonIcon
                    data-error-icon=""
                    data-has-error-text={dataAttr(hasStatusText)}
                >
                    {errorIcon ?? <ButtonErrorIcon />}
                </ButtonIcon>
            )}

            {hasStatusText ? statusText : null}

            {isLoading && spinnerPlacement === "end" && (
                <ButtonSpinner
                    loadingText={loadingText}
                    spinnerPlacement={"end"}
                >
                    {spinner}
                </ButtonSpinner>
            )}
        </>
    ) : null;

    const contentTarget = isStatusActive
        ? "exit"
        : hasBeenStatusRef.current
          ? "reenter"
          : "animate";

    return (
        <span data-part="status-stack">
            {reduceMotion ? (
                <span
                    aria-hidden={isStatusActive && hasStatusText ? true : undefined}
                    data-hidden={dataAttr(isStatusActive)}
                    data-part="content"
                    data-reduced-motion=""
                >
                    {LeftIcon}
                    {content}
                    {RightIcon}
                </span>
            ) : (
                <m.span
                    animate={contentTarget}
                    aria-hidden={isStatusActive && hasStatusText ? true : undefined}
                    data-hidden={dataAttr(isStatusActive)}
                    data-part="content"
                    initial={false}
                    variants={contentVariants}
                >
                    {LeftIcon}
                    {content}
                    {RightIcon}
                </m.span>
            )}

            {reduceMotion ? (
                isStatusActive ? (
                    <span
                        aria-live={hasStatusText ? "polite" : undefined}
                        data-part="status"
                        role={hasStatusText ? "status" : undefined}
                    >
                        {statusNode}
                    </span>
                ) : null
            ) : (
                <AnimatePresence initial={false}>
                    {isStatusActive && (
                        <ButtonStatusLayer
                            hasStatusText={hasStatusText}
                            key={status}
                            variants={contentVariants}
                        >
                            {statusNode}
                        </ButtonStatusLayer>
                    )}
                </AnimatePresence>
            )}
        </span>
    );
}

interface ButtonStatusLayerProps {
    children: React.ReactNode;
    hasStatusText: boolean;
    variants: Variants;
}

function ButtonStatusLayer({ children, hasStatusText, variants }: ButtonStatusLayerProps) {
    const isPresent = useIsPresent();

    return (
        <m.span
            animate="animate"
            aria-hidden={isPresent ? undefined : true}
            aria-live={isPresent && hasStatusText ? "polite" : undefined}
            data-exiting={dataAttr(!isPresent)}
            data-part="status"
            exit="exit"
            initial="initial"
            role={isPresent && hasStatusText ? "status" : undefined}
            variants={variants}
        >
            {children}
        </m.span>
    );
}

interface ButtonSpinnerOptions {
    loadingText?: React.ReactNode;
    /**
     * Placement of the loading spinner relative to `loadingText`.
     * @default "start"
     */
    spinnerPlacement?: "start" | "end";
}

interface ButtonSpinnerProps extends HTMLDreamyProps<"div">, ButtonSpinnerOptions {}

function ButtonSpinner(props: ButtonSpinnerProps) {
    const {
        loadingText,
        spinnerPlacement,
        children = (
            <Spinner
                aria-hidden="true"
                color="currentColor"
                size={"sm"}
            />
        ),
        ...rest
    } = props;

    return (
        <Span
            aria-hidden={loadingText ? true : undefined}
            {...rest}
            data-has-loading-text={dataAttr(!!loadingText)}
            data-part={
                spinnerPlacement === "start"
                    ? "icon-left"
                    : spinnerPlacement === "end"
                      ? "icon-right"
                      : undefined
            }
            data-spinner=""
        >
            {children}
        </Span>
    );
}

interface ButtonIconProps extends HTMLDreamyProps<"span"> {}

function ButtonIcon(props: ButtonIconProps) {
    const { children, ...rest } = props;

    const _children =
        isValidElement(children) && children.type !== Fragment
            ? cloneElement(
                  children as ReactElement<{
                      "aria-hidden"?: boolean;
                      focusable?: boolean;
                  }>,
                  {
                      "aria-hidden": true,
                      focusable: false
                  }
              )
            : children;

    return <Span {...rest}>{_children}</Span>;
}

function ButtonSuccessCheckIcon() {
    const motionVariants = useMotionVariants();
    const reduceMotion = useReducedMotion();
    const variants = motionVariants.buttonSuccessIcon ?? defaultMotionVariants.buttonSuccessIcon;

    return (
        <m.svg
            animate="animate"
            aria-hidden
            custom={"root" satisfies ButtonSuccessIconPart}
            data-success-check=""
            fill="none"
            focusable={false}
            initial={reduceMotion ? false : "initial"}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.25}
            variants={variants}
            viewBox="0 0 24 24"
        >
            <m.path
                custom={"circle" satisfies ButtonSuccessIconPart}
                d="M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20"
                variants={variants}
            />
            <m.path
                custom={"check" satisfies ButtonSuccessIconPart}
                d="m7.75 12.25 2.75 2.75 5.75-6"
                variants={variants}
            />
        </m.svg>
    );
}

function ButtonErrorIcon() {
    const motionVariants = useMotionVariants();
    const reduceMotion = useReducedMotion();
    const variants = motionVariants.buttonErrorIcon ?? defaultMotionVariants.buttonErrorIcon;

    return (
        <m.svg
            animate="animate"
            aria-hidden
            custom={"root" satisfies ButtonErrorIconPart}
            data-error-mark=""
            fill="none"
            focusable={false}
            initial={reduceMotion ? false : "initial"}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.25}
            variants={variants}
            viewBox="0 0 24 24"
        >
            <m.path
                custom={"circle" satisfies ButtonErrorIconPart}
                d="M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20"
                variants={variants}
            />
            <m.path
                custom={"cross1" satisfies ButtonErrorIconPart}
                d="m8.75 8.75 6.5 6.5"
                variants={variants}
            />
            <m.path
                custom={"cross2" satisfies ButtonErrorIconPart}
                d="m15.25 8.75-6.5 6.5"
                variants={variants}
            />
        </m.svg>
    );
}
