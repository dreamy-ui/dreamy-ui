import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { render } from "../test/render";
import { Text } from "./index";

describe("Text", () => {
    it("defaults to a paragraph for body copy", () => {
        render(<Text>Body copy</Text>);

        const text = screen.getByText("Body copy");

        expect(text.tagName).toBe("P");
        expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    });

    it("supports polymorphic as for inline text", () => {
        render(
            <Text
                as="span"
                data-testid="text"
                size="sm"
            >
                Inline note
            </Text>
        );

        const text = screen.getByTestId("text");

        expect(text.tagName).toBe("SPAN");
        expect(text).not.toHaveAttribute("as");
        expect(text).toHaveTextContent("Inline note");
    });

    it("does not expose heading semantics when styled large", () => {
        render(<Text size="2xl">Large supporting text</Text>);

        expect(screen.getByText("Large supporting text").tagName).toBe("P");
        expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    });

    it("applies every size class from xs through 7xl and merges custom className", () => {
        const sizes = [
            "xs",
            "sm",
            "md",
            "lg",
            "xl",
            "2xl",
            "3xl",
            "4xl",
            "5xl",
            "6xl",
            "7xl"
        ] as const;

        render(
            <>
                {sizes.map((size) => (
                    <Text
                        className={size === "5xl" ? "custom-5xl" : undefined}
                        key={size}
                        size={size}
                    >
                        {`${size} text`}
                    </Text>
                ))}
            </>
        );

        for (const size of sizes) {
            expect(screen.getByText(`${size} text`)).toHaveClass(`textStyle_${size}`);
        }
        expect(screen.getByText("5xl text")).toHaveClass("custom-5xl");
    });

    it("applies heading and link variant classes", () => {
        render(
            <>
                <Text variant="heading">Heading text</Text>
                <Text variant="link">Link text</Text>
            </>
        );

        const headingText = screen.getByText("Heading text");
        const linkText = screen.getByText("Link text");

        expect(headingText).toHaveClass("textStyle_xl", "fw_bold", "ff_heading");
        expect(linkText).toHaveClass("fw_semibold");
    });
});
