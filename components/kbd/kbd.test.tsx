import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { render } from "../test/render";
import { Kbd } from "./index";

describe("Kbd", () => {
    it("renders a native kbd element by default and is not focusable", () => {
        render(
            <Kbd data-testid="kbd">
                Ctrl
            </Kbd>
        );

        const kbd = screen.getByTestId("kbd");

        expect(kbd).toHaveTextContent("Ctrl");
        expect(kbd).not.toHaveAttribute("tabindex");
        expect(kbd.tagName).toBe("KBD");
    });

    it("can render as a different element via the render prop", () => {
        render(
            <Kbd
                data-testid="kbd"
                render={<span />}
                size="sm"
            >
                Enter
            </Kbd>
        );

        const kbd = screen.getByTestId("kbd");

        expect(kbd.tagName).toBe("SPAN");
        expect(kbd).toHaveTextContent("Enter");
    });

    it("applies variant classes", () => {
        render(
            <>
                <Kbd
                    data-testid="kbd-subtle"
                    variant="subtle"
                >
                    Esc
                </Kbd>
                <Kbd
                    data-testid="kbd-plain"
                    variant="plain"
                >
                    Tab
                </Kbd>
            </>
        );

        expect(screen.getByTestId("kbd-subtle").className).toContain("kbd--variant_subtle");
        expect(screen.getByTestId("kbd-plain").className).toContain("kbd--variant_plain");
    });
});
