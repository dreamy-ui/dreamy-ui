import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { render } from "../test/render";
import { Heading } from "./index";

describe("Heading", () => {
    it("defaults to an h3 heading element", () => {
        render(<Heading>Section title</Heading>);

        const heading = screen.getByRole("heading", { level: 3, name: "Section title" });

        expect(heading.tagName).toBe("H3");
    });

    it("supports semantic heading levels via render", () => {
        render(
            <Heading
                render={<h1 />}
                size="2xl"
            >
                Page title
            </Heading>
        );

        expect(screen.getByRole("heading", { level: 1, name: "Page title" }).tagName).toBe("H1");
    });

    it("can render other heading levels for nested outline", () => {
        render(
            <Heading render={<h2 />}>
                Nested section
            </Heading>
        );

        expect(screen.getByRole("heading", { level: 2, name: "Nested section" })).toBeInTheDocument();
    });

    it("applies default heading pattern styles and merges custom className", () => {
        render(<Heading className="custom-heading">Default styled</Heading>);

        const heading = screen.getByRole("heading", { level: 3, name: "Default styled" });

        expect(heading).toHaveClass("textStyle_xl", "fw_bold", "ff_heading", "custom-heading");
    });

    it("applies size overrides while preserving heading font styles", () => {
        render(<Heading size="2xl">Large heading</Heading>);

        const heading = screen.getByRole("heading", { level: 3, name: "Large heading" });

        expect(heading).toHaveClass("textStyle_2xl", "fw_bold", "ff_heading");
    });

    it("supports link variant styling", () => {
        render(<Heading variant="link">Linked heading</Heading>);

        const heading = screen.getByRole("heading", { level: 3, name: "Linked heading" });

        expect(heading).toHaveClass("fw_semibold");
        expect(heading).not.toHaveClass("ff_heading");
    });
});
