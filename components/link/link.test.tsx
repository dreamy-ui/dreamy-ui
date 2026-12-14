import { screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { render } from "../test/render";
import { Link } from "./index";

function FrameworkLink({ to, ...props }: Omit<ComponentProps<"a">, "href"> & { to: string }) {
    return (
        <a
            data-framework="router"
            href={to}
            {...props}
        />
    );
}

describe("Link", () => {
    it("renders as an anchor with href and accessible name", () => {
        render(
            <Link
                data-testid="link"
                href="/docs"
            >
                View docs
            </Link>
        );

        const link = screen.getByRole("link", { name: "View docs" });

        expect(link.tagName).toBe("A");
        expect(link).toHaveAttribute("href", "/docs");
        expect(link).not.toHaveAttribute("role", "button");
    });

    it("opens external links in a new tab with default safe rel", () => {
        render(
            <Link
                href="https://dreamy-ui.com"
                isExternal
            >
                Dreamy UI
            </Link>
        );

        const link = screen.getByRole("link", { name: "Dreamy UI" });

        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("preserves explicit rel on external links", () => {
        render(
            <Link
                href="https://dreamy-ui.com"
                isExternal
                rel="noopener"
            >
                Dreamy UI
            </Link>
        );

        const link = screen.getByRole("link", { name: "Dreamy UI" });

        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener");
    });

    it("supports icon-only links with an aria-label", () => {
        render(
            <Link
                aria-label="Open settings"
                href="/settings"
            >
                <span aria-hidden="true">⚙</span>
            </Link>
        );

        expect(screen.getByRole("link", { name: "Open settings" })).toHaveAttribute(
            "href",
            "/settings"
        );
    });

    it("supports custom element and function render props for framework routers", () => {
        render(
            <>
                <Link
                    className="extra-class"
                    color="primary"
                    render={<FrameworkLink to="/docs" />}
                >
                    Router Docs
                </Link>
                <Link
                    isExternal
                    render={(props) => (
                        <FrameworkLink
                            {...props}
                            to="/external"
                        />
                    )}
                >
                    Router External
                </Link>
            </>
        );

        const docsLink = screen.getByRole("link", { name: "Router Docs" });
        expect(docsLink).toHaveAttribute("data-framework", "router");
        expect(docsLink).toHaveAttribute("href", "/docs");
        expect(docsLink.className).toContain("extra-class");
        expect(docsLink.className).toContain("fw_semibold");

        const externalLink = screen.getByRole("link", { name: "Router External" });
        expect(externalLink).toHaveAttribute("data-framework", "router");
        expect(externalLink).toHaveAttribute("href", "/external");
        expect(externalLink).toHaveAttribute("target", "_blank");
        expect(externalLink).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("preserves user className alongside default link classes", () => {
        render(
            <Link
                className="custom-link"
                href="/about"
            >
                About
            </Link>
        );

        const link = screen.getByRole("link", { name: "About" });
        expect(link.className).toContain("custom-link");
        expect(link.className).toContain("fw_semibold");
    });
});
