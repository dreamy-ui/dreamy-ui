import fs from "node:fs/promises";
import path from "node:path";
import { detectJsxExtensions } from "./system";

export async function updateFactory(jsxFolder: string, typesFolder: string) {
    await Promise.all([updateFactoryFile(jsxFolder), updateFactoryTypes(typesFolder)]);
}

async function updateFactoryFile(jsxFolder: string) {
    const exts = await detectJsxExtensions(jsxFolder);
    await Promise.all(
        exts.map((ext) =>
            fs.writeFile(path.join(jsxFolder, `factory.${ext}`), createFactoryFileContent(ext))
        )
    );
}

async function updateFactoryTypes(typesFolder: string) {
    const factoryFile = path.join(typesFolder, "jsx.d.ts");
    let factoryFileContent = await fs.readFile(factoryFile, "utf8");

    factoryFileContent = factoryFileContent.replace(
        /import type \{([^}]+)\} from 'react'/,
        (match, imports: string) => {
            if (/\bReactElement\b/.test(imports)) return match;
            return `import type { ${imports.trim()}, ReactElement } from 'react'`;
        }
    );

    factoryFileContent = factoryFileContent.replace(
        /export interface AsProps \{[^}]*\}/,
        `export interface AsProps {
  as?: ElementType | undefined
  render?: ReactElement<any> | ((props: any, state?: any) => ReactElement<any>) | undefined
  asChild?: boolean | undefined
}`
    );

    if (!factoryFileContent.includes("export type ComponentAsProps")) {
        if (factoryFileContent.includes("type ComponentAsProps")) {
            factoryFileContent = factoryFileContent.replace(
                "type ComponentAsProps<T extends ElementType>",
                "export type ComponentAsProps<T extends ElementType>"
            );
        } else {
            factoryFileContent = factoryFileContent.replace(
                /type BaseComponentProps<T extends ElementType> = ComponentProps<T> & UnstyledProps & AsProps/,
                `export type ComponentAsProps<T extends ElementType> = 'render' extends keyof ComponentProps<T>
  ? Omit<AsProps, 'render'>
  : AsProps

type BaseComponentProps<T extends ElementType> = ComponentProps<T> & UnstyledProps & ComponentAsProps<T>`
            );
        }
    }

    await fs.writeFile(factoryFile, factoryFileContent);
}

const createFactoryFileContent = (ext: "js" | "mjs") => `import { Children, cloneElement, createElement, forwardRef, isValidElement } from "react";
import { cx, cva } from "../css/index.${ext}";
import {
    composeCvaFn,
    composeShouldForwardProps,
    getDisplayName,
    mergeDefaultProps,
    serializeSplitStyles,
    splitJsxProps
} from "./helper.${ext}";
import { isCssProperty } from "./is-valid-prop.${ext}";

function setRef(ref, value) {
    if (typeof ref === "function") {
        return ref(value);
    } else if (ref !== null && ref !== undefined) {
        ref.current = value;
    }
}

function composeRefs(...refs) {
    const active = refs.filter(Boolean);
    if (active.length <= 1) return active[0];
    return (node) => {
        const cleanups = active.map((ref) => setRef(ref, node));
        return () => {
            for (let i = 0; i < cleanups.length; i++) {
                const cleanup = cleanups[i];
                if (typeof cleanup === "function") cleanup();
                else setRef(active[i], null);
            }
        };
    };
}

function isEventPrevented(event) {
    return !!(event?.isDefaultPrevented?.() ?? event?.defaultPrevented);
}

function getElementRef(element) {
    if (!element) return undefined;
    if (element.props && element.props.ref !== undefined) {
        return element.props.ref;
    }
    if (Object.prototype.propertyIsEnumerable.call(element, "ref")) {
        return element.ref;
    }
    return undefined;
}

function mergeRenderProps(earlier, later) {
    const result = { ...earlier };
    for (const key in later) {
        const value = later[key];
        if (value === undefined) continue;
        const prev = result[key];
        if (prev === undefined) {
            result[key] = value;
        } else if (key === "className") {
            result.className = cx(prev, value);
        } else if (
            key === "style" &&
            typeof prev === "object" &&
            prev !== null &&
            typeof value === "object" &&
            value !== null
        ) {
            result.style = { ...prev, ...value };
        } else if (key === "ref") {
            result.ref = composeRefs(prev, value);
        } else if (/^on[A-Z]/.test(key) && typeof prev === "function" && typeof value === "function") {
            result[key] = (...args) => {
                const returned = value(...args);
                if (!isEventPrevented(args[0])) {
                    prev(...args);
                }
                return returned;
            };
        } else {
            result[key] = value;
        }
    }
    return result;
}

const dreamyProprietaryProps = new Set([
    "onChangeValue",
    "onChangeStart",
    "onChangeEnd",
    "isInvalid",
    "isDisabled",
    "isRequired",
    "isReadOnly",
    "isChecked",
    "isIndeterminate",
    "isFocusable",
    "isPreviewFocusable",
    "isSelected",
    "isClearable",
    "isMultiple",
    "isNative",
    "isCard",
    "isReversed",
    "isOpen",
    "isLoading",
    "isActive",
    "reduceMotion",
    "defaultIsOpen"
]);

function styledFn(BaseComponent, recipeOrConfig = {}, options = {}) {
    const recipeFn = recipeOrConfig.__cva__ || recipeOrConfig.__recipe__ ? recipeOrConfig : cva(recipeOrConfig);
    const composedRecipeFn = composeCvaFn(BaseComponent?.__cva__, recipeFn);
    const getRaw = composedRecipeFn.__memoizedRaw__ || composedRecipeFn.raw;
    const variantKeys = composedRecipeFn.variantKeys;
    const variantSet = new Set(variantKeys);
    const forwardFn = options.shouldForwardProp || ((prop) => !variantSet.has(prop) && !isCssProperty(prop));
    const forwardProps = options.forwardProps;
    const forwardPropSet = forwardProps?.length ? new Set(forwardProps) : undefined;
    const shouldForwardProp = (prop) => {
        if (forwardPropSet?.has(prop)) return true;
        if (dreamyProprietaryProps.has(prop)) return false;
        return forwardFn(prop, variantKeys);
    };

    const dataProps =
        options.dataAttr && recipeOrConfig.__name__ ? { "data-recipe": recipeOrConfig.__name__ } : {};
    const defaultProps = Object.assign(dataProps, options.defaultProps);
    const hasDefaultProps = Object.keys(defaultProps).length > 0;

    const shouldForward = composeShouldForwardProps(BaseComponent, shouldForwardProp);
    const DefaultElement = BaseComponent?.__base__ || BaseComponent;
    const isIntrinsic = typeof DefaultElement === "string";

    const DreamyComponent = /* @__PURE__ */ forwardRef(function DreamyComponent(props, ref) {
        const unstyled = props.unstyled;
        const children = props.children;
        const asChild = props.asChild;
        const Element = isIntrinsic ? props.as || DefaultElement : DefaultElement;
        const render = isIntrinsic ? props.render : undefined;

        let combinedProps = props;
        if (hasDefaultProps) {
            if (isIntrinsic) {
                const { unstyled: _u, children: _c, asChild: _a, render: _r, as: _as, ...restProps } = props;
                combinedProps = mergeDefaultProps(defaultProps, restProps);
                if (defaultProps.className && restProps.className) {
                    combinedProps.className = cx(defaultProps.className, restProps.className);
                }
            } else {
                const { unstyled: _u, children: _c, asChild: _a, ...restProps } = props;
                combinedProps = mergeDefaultProps(defaultProps, restProps);
                if (defaultProps.className && restProps.className) {
                    combinedProps.className = cx(defaultProps.className, restProps.className);
                }
            }
        } else if (asChild !== undefined || render !== undefined || (isIntrinsic && props.as !== undefined)) {
            // asChild, intrinsic render, and intrinsic as must not be forwarded to the DOM or child
            if (isIntrinsic) {
                const { asChild: _a, render: _r, as: _as, ...restProps } = props;
                combinedProps = restProps;
            } else {
                const { asChild: _a, ...restProps } = props;
                combinedProps = restProps;
            }
        }

        const [htmlProps, forwardedProps, variantProps, propStyles, cssStyles, elementProps] = splitJsxProps(
            combinedProps,
            shouldForward,
            variantSet,
            isCssProperty
        );

        const hasStyles = propStyles || cssStyles !== undefined;
        let className;
        if (unstyled) {
            className = cx(hasStyles && serializeSplitStyles(propStyles, cssStyles), combinedProps.className);
        } else if (recipeOrConfig.__recipe__) {
            const getCompounds = composedRecipeFn.__getCompoundVariantClasses__;
            const hasGetCompounds = typeof getCompounds === "function";
            const compoundVariantClasses = hasGetCompounds ? getCompounds(variantProps) : undefined;
            className = cx(
                hasGetCompounds
                    ? composedRecipeFn(variantProps, false)
                    : composedRecipeFn(variantProps),
                compoundVariantClasses,
                hasStyles && serializeSplitStyles(propStyles, cssStyles),
                combinedProps.className
            );
        } else {
            className = cx(
                hasStyles
                    ? serializeSplitStyles(propStyles, cssStyles, getRaw(variantProps))
                    : composedRecipeFn(variantProps),
                combinedProps.className
            );
        }

        if (asChild) {
            const onlyChild = Children.only(children);
            if (!isValidElement(onlyChild)) return null;
            const onlyChildRef = getElementRef(onlyChild);
            const baseProps = {
                ref,
                ...forwardedProps,
                ...elementProps,
                ...htmlProps,
                className
            };
            const laterProps =
                onlyChildRef !== undefined && onlyChild.props?.ref === undefined
                    ? { ...onlyChild.props, ref: onlyChildRef }
                    : onlyChild.props;
            return cloneElement(onlyChild, mergeRenderProps(baseProps, laterProps));
        }

        const resolvedChildren = children ?? combinedProps.children;

        if (isIntrinsic && render != null) {
            const baseProps = {
                ref,
                ...forwardedProps,
                ...elementProps,
                ...htmlProps,
                className
            };
            if (resolvedChildren !== undefined) {
                baseProps.children = resolvedChildren;
            }
            if (typeof render === "function") {
                return render(baseProps, {});
            }
            if (isValidElement(render)) {
                const elementRef = getElementRef(render);
                const laterProps =
                    elementRef !== undefined && render.props?.ref === undefined
                        ? { ...render.props, ref: elementRef }
                        : render.props;
                return cloneElement(render, mergeRenderProps(baseProps, laterProps));
            }
        }

        return createElement(
            Element,
            {
                ref,
                ...forwardedProps,
                ...elementProps,
                ...htmlProps,
                className
            },
            resolvedChildren
        );
    });

    const name = getDisplayName(DefaultElement);
    DreamyComponent.displayName = \`dreamy.\${name}\`;
    DreamyComponent.__cva__ = composedRecipeFn;
    DreamyComponent.__base__ = DefaultElement;
    DreamyComponent.__shouldForwardProps__ = shouldForwardProp;

    return DreamyComponent;
}

function createJsxFactory() {
    const cache = new Map();
    return new Proxy(styledFn, {
        apply(_, __, args) {
            return styledFn(...args);
        },
        get(_, el) {
            if (!cache.has(el)) cache.set(el, styledFn(el));
            return cache.get(el);
        }
    });
}

export const dreamy = /* @__PURE__ */ createJsxFactory();
`;
