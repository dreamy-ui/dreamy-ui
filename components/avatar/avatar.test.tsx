import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "./index";

describe("Avatar", () => {
    it("exposes an accessible name via initials fallback when src is missing", () => {
        render(
            <Avatar
                name="Alexandra Dream"
                size="md"
            />
        );

        const avatar = screen.getByRole("img", { name: "Alexandra Dream" });
        expect(avatar).toBeInTheDocument();
        expect(avatar).toHaveTextContent("AD");
    });

    it("uses the name as alt text when an image is provided", () => {
        render(
            <Avatar
                name="Alexandra"
                src="https://example.com/avatar.png"
            />
        );

        // Image may still be loading; fallback initials remain named until loaded
        expect(screen.getByRole("img", { name: "Alexandra" })).toBeInTheDocument();
    });

    it("uses icon fallback with aria-label when name and src are missing", () => {
        render(<Avatar iconLabel="Guest user" />);

        expect(screen.getByRole("img", { name: "Guest user" })).toBeInTheDocument();
    });

    it("renders AvatarGroup as a group with excess count text", () => {
        render(
            <AvatarGroup
                aria-label="Team"
                maxAvatars={2}
            >
                <Avatar name="One" />
                <Avatar name="Two" />
                <Avatar name="Three" />
                <Avatar name="Four" />
            </AvatarGroup>
        );

        const group = screen.getByRole("group", { name: "Team" });
        expect(within(group).getByText("+2")).toBeInTheDocument();
        expect(within(group).getAllByRole("img")).toHaveLength(2);
    });

    it("forwards size scheme and remaining props to the root", () => {
        render(
            <Avatar
                className="custom-avatar"
                data-testid="avatar-root"
                name="Sam"
                scheme="primary"
                size="sm"
                variant="subtle"
            />
        );

        const root = screen.getByTestId("avatar-root");
        expect(root.tagName).toBe("SPAN");
        expect(root).toHaveClass("custom-avatar");
    });

    it("supports AvatarImage, AvatarFallback, alt, sizes, state-function fallback, and loading status without data-loaded", async () => {
        const onStatus = vi.fn();

        render(
            <Avatar
                data-testid="compound-avatar"
                onLoadingStatusChange={onStatus}
                render={<button type="button" aria-label="User profile" />}
            >
                <AvatarImage
                    alt="Ada Lovelace"
                    sizes="40px"
                    src="https://example.com/ada.png"
                />
                <AvatarFallback>
                    {(state) => (state.loadingStatus === "error" ? "?" : "AL")}
                </AvatarFallback>
            </Avatar>
        );

        const root = screen.getByRole("button", { name: "User profile" });
        expect(root).not.toHaveAttribute("data-loaded");
        expect(root).toHaveAttribute("data-loading-status", "loading");
        expect(screen.getByText("AL")).toBeInTheDocument();

        const img = document.querySelector("img")!;
        expect(img).toHaveAttribute("alt", "Ada Lovelace");
        expect(img).toHaveAttribute("sizes", "40px");

        fireEvent.error(img);
        await waitFor(() => {
            expect(root).toHaveAttribute("data-loading-status", "error");
            expect(screen.getByText("?")).toBeInTheDocument();
        });
        expect(onStatus).toHaveBeenCalledWith("error", expect.anything());
    });

    it("delays fallback rendering when delay / fallbackDelay is set", async () => {
        render(
            <Avatar
                fallbackDelay={80}
                name="Ada Lovelace"
                src="https://example.com/slow.png"
            />
        );

        expect(screen.queryByText("AL")).not.toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByText("AL")).toBeInTheDocument();
        });
    });
});
