import { definePattern } from "@pandacss/dev";

export const visuallyHidden = definePattern({
    jsxElement: "span",
    jsx: ["VisuallyHidden", "VisuallyHiddenInput"],
    transform(props) {
        return {
            srOnly: true,
            ...props
        };
    }
});
