import { TRANSITION_DEFAULTS, TRANSITION_EASINGS } from "@/utils";
import type { Transition, Variants } from "motion/react";

function hasPositiveStartingHeight(startingHeight?: number | string) {
    if (startingHeight == null || startingHeight === 0 || startingHeight === "0") {
        return false;
    }
    const parsed = Number.parseFloat(startingHeight.toString());
    return Number.isFinite(parsed) && parsed > 0;
}

type VariantKeys =
    | "modal"
    | "drawer"
    | "overlay"
    | "tooltip"
    | "popover"
    | "collapse"
    | "checkboxCheckIcon"
    | "buttonContent"
    | "buttonSuccessIcon"
    | "buttonErrorIcon"
    | "actionBar";
export type DefaultVariants = Record<VariantKeys, Variants>;

export type MotionVariants = typeof defaultMotionVariants;

/**
 * Element of the button success icon a `buttonSuccessIcon` variant is resolved for.
 * Passed as the motion `custom` prop.
 */
export type ButtonSuccessIconPart = "root" | "circle" | "check";

/**
 * Element of the button error icon a `buttonErrorIcon` variant is resolved for.
 * Passed as the motion `custom` prop.
 */
export type ButtonErrorIconPart = "root" | "circle" | "cross1" | "cross2";

function getButtonStatusIconInitial(part: ButtonSuccessIconPart | ButtonErrorIconPart) {
    return part === "root" ? { scale: 0.5, opacity: 0 } : { pathLength: 0, opacity: 0 };
}

interface DrawerMotionCustom {
    placement?: "left" | "right" | "top" | "bottom";
}

function getDrawerOffset(placement: DrawerMotionCustom["placement"] = "right") {
    switch (placement) {
        case "left":
            return { x: "-100%", y: 0 };
        case "top":
            return { x: 0, y: "-100%" };
        case "bottom":
            return { x: 0, y: "100%" };
        default:
            return { x: "100%", y: 0 };
    }
}

export const defaultMotionVariants: DefaultVariants = {
    modal: {
        initial: {
            opacity: 0,
            scale: 0.95,
            transition: TRANSITION_DEFAULTS.enter
        },
        animate: { opacity: 1, scale: 1 },
        exit: {
            opacity: 0,
            scale: 0.95,
            transition: TRANSITION_DEFAULTS.exit
        }
    },
    drawer: {
        initial: (custom: DrawerMotionCustom = {}) => ({
            ...getDrawerOffset(custom.placement),
            opacity: 0,
            transition: TRANSITION_DEFAULTS.enter
        }),
        animate: {
            x: 0,
            y: 0,
            opacity: 1
        },
        exit: (custom: DrawerMotionCustom = {}) => ({
            ...getDrawerOffset(custom.placement),
            opacity: 0,
            transition: TRANSITION_DEFAULTS.exit
        })
    },
    overlay: {
        initial: {
            opacity: 0,
            transition: TRANSITION_DEFAULTS.enter
        },
        animate: { opacity: 1 },
        exit: {
            opacity: 0,
            transition: TRANSITION_DEFAULTS.exit
        }
    },
    tooltip: {
        initial: {
            scale: 1,
            opacity: 1,
            transition: {
                opacity: {
                    ease: TRANSITION_EASINGS.easeOut,
                    duration: 0.2
                },
                scale: { duration: 0.2, ease: [0.175, 0.885, 0.4, 1.1] }
            }
        },
        exit: {
            scale: 0.85,
            opacity: 0,
            transition: {
                opacity: {
                    duration: 0.15,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                scale: {
                    duration: 0.2,
                    ease: TRANSITION_EASINGS.easeInOut
                }
            }
        }
    },
    popover: {
        initial: {
            opacity: 1,
            scale: 1,
            transition: TRANSITION_DEFAULTS.enter
        },
        exit: {
            opacity: 0,
            scale: 0.95,
            transition: TRANSITION_DEFAULTS.exit
        }
    },
    collapse: {
        initial: ({ animateOpacity, endingHeight, transition, transitionEnd, delay }) => ({
            ...(animateOpacity && { opacity: 1 }),
            height: endingHeight,
            transitionEnd: transitionEnd?.enter,
            transition: transition?.enter ?? {
                height: {
                    duration: 0.3,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                opacity: {
                    duration: 0.4,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                delay: typeof delay === "number" ? delay : delay?.enter
            }
        }),
        exit: ({ animateOpacity, startingHeight, transition, transitionEnd, delay }) => ({
            ...(animateOpacity && {
                opacity: hasPositiveStartingHeight(startingHeight) ? 1 : 0
            }),
            height: startingHeight,
            transitionEnd: transitionEnd?.exit,
            transition: transition?.exit ?? {
                height: {
                    duration: 0.2,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                opacity: {
                    duration: 0.3,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                delay: typeof delay === "number" ? delay : delay?.exit
            }
        })
    },
    checkboxCheckIcon: {
        animate: ({ isChecked, active, animationTime }) => ({
            pathOffset: active ? 0.5 : !isChecked ? 1 : 0,
            pathLength: 1,
            pathSpacing: 1,
            transition: {
                duration:
                    ((!isChecked && active) || (isChecked && !active)
                        ? animationTime
                        : animationTime / 4) / 1000,
                ease: TRANSITION_EASINGS.easeInOut
            }
        })
    },
    buttonContent: {
        initial: {
            y: "-100%",
            opacity: 0
        },
        animate: {
            y: "0%",
            opacity: 1,
            transition: {
                y: { duration: 0.16, ease: TRANSITION_EASINGS.easeOut },
                opacity: { duration: 0.12, ease: TRANSITION_EASINGS.easeOut }
            }
        },
        exit: {
            y: "100%",
            opacity: 0,
            transition: {
                y: { duration: 0.14, ease: TRANSITION_EASINGS.easeIn },
                opacity: { duration: 0.1, ease: TRANSITION_EASINGS.easeIn }
            }
        }
    },
    buttonSuccessIcon: {
        initial: getButtonStatusIconInitial,
        animate: (part: ButtonSuccessIconPart) => {
            if (part === "root") {
                return {
                    scale: 1,
                    opacity: 1,
                    transition: { duration: 0.2, ease: TRANSITION_EASINGS.easeOut }
                };
            }

            const delay = part === "check" ? 0.25 : 0.05;

            return {
                pathLength: 1,
                opacity: 1,
                transition: {
                    pathLength: {
                        duration: part === "check" ? 0.2 : 0.3,
                        ease: TRANSITION_EASINGS.easeOut,
                        delay
                    },
                    opacity: { duration: 0.01, delay }
                }
            };
        }
    },
    buttonErrorIcon: {
        initial: getButtonStatusIconInitial,
        animate: (part: ButtonErrorIconPart) => {
            if (part === "root") {
                return {
                    scale: 1,
                    opacity: 1,
                    transition: { duration: 0.2, ease: TRANSITION_EASINGS.easeOut }
                };
            }

            const delay = part === "cross2" ? 0.32 : part === "cross1" ? 0.22 : 0.05;

            return {
                pathLength: 1,
                opacity: 1,
                transition: {
                    pathLength: {
                        duration: part === "circle" ? 0.3 : 0.15,
                        ease: TRANSITION_EASINGS.easeOut,
                        delay
                    },
                    opacity: { duration: 0.01, delay }
                }
            };
        }
    },
    actionBar: {
        initial: { y: 100, opacity: 0, transition: TRANSITION_DEFAULTS.enter },
        animate: { y: 0, opacity: 1 },
        exit: { y: 100, opacity: 0, transition: TRANSITION_DEFAULTS.exit }
    }
} as const;

Object.freeze(defaultMotionVariants);

export const bouncyMotionVariants: DefaultVariants = {
    modal: {
        initial: {
            opacity: 0,
            scale: 0.85
        },
        animate: {
            opacity: 1,
            scale: 1,
            transition: {
                type: "spring",
                stiffness: 380,
                damping: 18
            }
        },
        exit: {
            opacity: 0,
            scale: 0.88,
            transition: {
                duration: 0.18,
                ease: TRANSITION_EASINGS.easeInOut
            }
        }
    },
    drawer: {
        initial: (custom: DrawerMotionCustom = {}) => ({
            ...getDrawerOffset(custom.placement),
            opacity: 0
        }),
        animate: {
            x: 0,
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 380,
                damping: 22
            }
        },
        exit: (custom: DrawerMotionCustom = {}) => ({
            ...getDrawerOffset(custom.placement),
            opacity: 0,
            transition: {
                duration: 0.18,
                ease: TRANSITION_EASINGS.easeInOut
            }
        })
    },
    overlay: {
        initial: { opacity: 0 },
        animate: {
            opacity: 1,
            transition: { duration: 0.25, ease: TRANSITION_EASINGS.easeOut }
        },
        exit: {
            opacity: 0,
            transition: { duration: 0.18, ease: TRANSITION_EASINGS.easeIn }
        }
    },
    tooltip: {
        initial: {
            scale: 1,
            opacity: 1,
            transition: {
                opacity: { ease: TRANSITION_EASINGS.easeOut, duration: 0.15 },
                scale: { type: "spring", stiffness: 500, damping: 14 }
            }
        },
        exit: {
            scale: 0.8,
            opacity: 0,
            transition: {
                opacity: { duration: 0.12, ease: TRANSITION_EASINGS.easeInOut },
                scale: { duration: 0.14, ease: TRANSITION_EASINGS.easeInOut }
            }
        }
    },
    popover: {
        initial: {
            opacity: 1,
            scale: 1,
            transition: {
                type: "spring",
                stiffness: 380,
                damping: 18
            }
        },
        exit: {
            opacity: 0,
            scale: 0.92,
            transition: { duration: 0.15, ease: TRANSITION_EASINGS.easeInOut }
        }
    },
    collapse: {
        initial: ({ animateOpacity, endingHeight, transition, transitionEnd, delay }) => ({
            ...(animateOpacity && { opacity: 1 }),
            height: endingHeight,
            transitionEnd: transitionEnd?.enter,
            transition: transition?.enter ?? {
                height: {
                    type: "spring",
                    stiffness: 280,
                    damping: 22
                },
                opacity: {
                    duration: 0.3,
                    ease: TRANSITION_EASINGS.easeOut
                },
                delay: typeof delay === "number" ? delay : delay?.enter
            }
        }),
        exit: ({ animateOpacity, startingHeight, transition, transitionEnd, delay }) => ({
            ...(animateOpacity && {
                opacity: hasPositiveStartingHeight(startingHeight) ? 1 : 0
            }),
            height: startingHeight,
            transitionEnd: transitionEnd?.exit,
            transition: transition?.exit ?? {
                height: {
                    duration: 0.22,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                opacity: {
                    duration: 0.18,
                    ease: TRANSITION_EASINGS.easeInOut
                },
                delay: typeof delay === "number" ? delay : delay?.exit
            }
        })
    },
    checkboxCheckIcon: {
        animate: ({ isChecked, active, animationTime }) => ({
            pathOffset: active ? 0.5 : !isChecked ? 1 : 0,
            pathLength: 1,
            pathSpacing: 1,
            transition: {
                type: "spring",
                stiffness: 500,
                damping: 20,
                duration:
                    ((!isChecked && active) || (isChecked && !active)
                        ? animationTime
                        : animationTime / 4) / 1000
            }
        })
    },
    buttonContent: {
        initial: {
            y: "-100%",
            opacity: 0
        },
        animate: {
            y: "0%",
            opacity: 1,
            transition: {
                y: { type: "spring", stiffness: 520, damping: 28 },
                opacity: { duration: 0.12, ease: TRANSITION_EASINGS.easeOut }
            }
        },
        exit: {
            y: "100%",
            opacity: 0,
            transition: {
                y: { duration: 0.14, ease: TRANSITION_EASINGS.easeIn },
                opacity: { duration: 0.1, ease: TRANSITION_EASINGS.easeIn }
            }
        }
    },
    buttonSuccessIcon: {
        initial: getButtonStatusIconInitial,
        animate: (part: ButtonSuccessIconPart) => {
            if (part === "root") {
                return {
                    scale: 1,
                    opacity: 1,
                    transition: {
                        scale: { type: "spring", stiffness: 520, damping: 14 },
                        opacity: { duration: 0.12, ease: TRANSITION_EASINGS.easeOut }
                    }
                };
            }

            const delay = part === "check" ? 0.2 : 0.04;

            return {
                pathLength: 1,
                opacity: 1,
                transition: {
                    pathLength:
                        part === "check"
                            ? { type: "spring", stiffness: 420, damping: 22, delay }
                            : { duration: 0.28, ease: TRANSITION_EASINGS.easeOut, delay },
                    opacity: { duration: 0.01, delay }
                }
            };
        }
    },
    buttonErrorIcon: {
        initial: getButtonStatusIconInitial,
        animate: (part: ButtonErrorIconPart) => {
            if (part === "root") {
                return {
                    scale: 1,
                    opacity: 1,
                    transition: {
                        scale: { type: "spring", stiffness: 520, damping: 14 },
                        opacity: { duration: 0.12, ease: TRANSITION_EASINGS.easeOut }
                    }
                };
            }

            const delay = part === "cross2" ? 0.27 : part === "cross1" ? 0.18 : 0.04;

            return {
                pathLength: 1,
                opacity: 1,
                transition: {
                    pathLength:
                        part === "circle"
                            ? { duration: 0.28, ease: TRANSITION_EASINGS.easeOut, delay }
                            : { type: "spring", stiffness: 420, damping: 22, delay },
                    opacity: { duration: 0.01, delay }
                }
            };
        }
    },
    actionBar: {
        initial: { y: 80, opacity: 0 },
        animate: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 340,
                damping: 16
            }
        },
        exit: {
            y: 80,
            opacity: 0,
            transition: { duration: 0.2, ease: TRANSITION_EASINGS.easeInOut }
        }
    }
} as const;

Object.freeze(bouncyMotionVariants);

export const defaultDefaultTransition = {
    type: "tween",
    ease: TRANSITION_EASINGS.easeInOut,
    duration: 0.2
} satisfies Transition;

Object.freeze(defaultDefaultTransition);

export const bouncyDefaultTransition = {
    type: "spring",
    stiffness: 380,
    damping: 18
} satisfies Transition;

Object.freeze(bouncyDefaultTransition);
