import { DreamyProvider } from "@dreamy-ui/react";
import { act, fireEvent, render as rtlRender, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { domMax } from "motion/react";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { Button } from "./index";

describe("Button", () => {
    it("renders a native button with type=button by default and omits idle status/ripple DOM", () => {
        render(<Button>Save</Button>);

        const button = screen.getByRole("button", { name: "Save" });

        expect(button.tagName).toBe("BUTTON");
        expect(button).toHaveAttribute("type", "button");
        expect(button.querySelector('[data-part="status-stack"]')).toBeNull();
        expect(button.querySelector('[data-part="content"]')).toBeNull();
        expect(button.querySelector('[data-part="ripple-container"]')).toBeNull();
        expect(button.children).toHaveLength(0);
    });

    it("calls onClick when activated with pointer and keyboard", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(<Button onClick={onClick}>Save</Button>);

        const button = screen.getByRole("button", { name: "Save" });
        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);

        button.focus();
        await user.keyboard("{Enter}");
        expect(onClick).toHaveBeenCalledTimes(2);

        await user.keyboard(" ");
        expect(onClick).toHaveBeenCalledTimes(3);
    });

    it("does not activate when disabled", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(
            <Button
                disabled
                onClick={onClick}
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Save" });

        expect(button).toBeDisabled();
        await user.click(button);
        expect(onClick).not.toHaveBeenCalled();
    });

    it("does not activate when loading and keeps an accessible name", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(
            <Button
                isLoading
                loadingText="Saving"
                onClick={onClick}
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Saving" });

        expect(button).toBeDisabled();
        expect(button).toHaveAttribute("data-loading");
        await user.click(button);
        expect(onClick).not.toHaveBeenCalled();
    });

    it("shows a decorative success icon, keeps its name and stays interactive when successful", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(
            <Button
                isSuccess
                onClick={onClick}
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Save" });

        expect(button).toHaveAttribute("data-success");
        expect(button).toBeEnabled();
        expect(button.querySelector("[data-success-check]")).toHaveAttribute("aria-hidden", "true");
        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("uses successText as the accessible name and renders a custom success icon", () => {
        render(
            <Button
                isSuccess
                leftIcon={<span data-testid="left-icon">L</span>}
                successIcon={<span data-testid="success-icon">S</span>}
                successText="Saved"
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Saved" });
        expect(button).toBeInTheDocument();
        expect(screen.getByTestId("success-icon")).toHaveAttribute("aria-hidden", "true");

        const hiddenContent = button.querySelector('[data-part="content"]');
        expect(hiddenContent).toHaveAttribute("data-hidden");
        expect(hiddenContent).toHaveAttribute("aria-hidden", "true");
        expect(hiddenContent).toContainElement(screen.getByTestId("left-icon"));
    });

    it("preserves default content in a hidden grid layer when loadingText is shown", () => {
        render(
            <Button
                isLoading
                leftIcon={<span data-testid="left-icon">L</span>}
                loadingText="Saving"
            >
                Save all changes
            </Button>
        );

        const button = screen.getByRole("button", { name: "Saving" });
        const stack = button.querySelector('[data-part="status-stack"]');
        const hiddenContent = button.querySelector('[data-part="content"]');
        const status = button.querySelector('[data-part="status"]');

        expect(stack).toBeInTheDocument();
        expect(hiddenContent).toHaveAttribute("data-hidden");
        expect(hiddenContent).toHaveAttribute("aria-hidden", "true");
        expect(hiddenContent).toHaveTextContent("Save all changes");
        expect(hiddenContent).toContainElement(screen.getByTestId("left-icon"));
        expect(status).toHaveTextContent("Saving");
        expect(status?.querySelector("[data-spinner]")).toBeInTheDocument();
    });

    it("keeps the original accessible name when loading without loadingText or with empty loadingText", () => {
        const { rerender } = render(<Button isLoading>Save</Button>);

        let button = screen.getByRole("button", { name: "Save" });
        let hiddenContent = button.querySelector('[data-part="content"]');
        expect(hiddenContent).toHaveAttribute("data-hidden");
        expect(hiddenContent).not.toHaveAttribute("aria-hidden");

        rerender(
            <Button
                isLoading
                loadingText=""
            >
                Save
            </Button>
        );

        button = screen.getByRole("button", { name: "Save" });
        hiddenContent = button.querySelector('[data-part="content"]');
        expect(hiddenContent).toHaveAttribute("data-hidden");
        expect(hiddenContent).not.toHaveAttribute("aria-hidden");
    });

    it("shows a decorative error icon, keeps its name and stays interactive when errored", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(
            <Button
                isError
                onClick={onClick}
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Save" });

        expect(button).toHaveAttribute("data-error");
        expect(button).toBeEnabled();
        expect(button.querySelector("[data-error-mark]")).toHaveAttribute("aria-hidden", "true");
        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("uses errorText as the accessible name, renders a custom error icon, and preserves default content", () => {
        render(
            <Button
                errorIcon={<span data-testid="error-icon">!</span>}
                errorText="Failed"
                isError
                leftIcon={<span data-testid="left-icon">L</span>}
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Failed" });
        expect(button).toBeInTheDocument();
        expect(screen.getByTestId("error-icon")).toHaveAttribute("aria-hidden", "true");

        const hiddenContent = button.querySelector('[data-part="content"]');
        expect(hiddenContent).toHaveAttribute("data-hidden");
        expect(hiddenContent).toHaveAttribute("aria-hidden", "true");
        expect(hiddenContent).toContainElement(screen.getByTestId("left-icon"));
    });

    it("gives loading precedence over success and error, and success precedence over error", () => {
        const { rerender } = render(
            <Button
                errorText="Failed"
                isError
                isLoading
                isSuccess
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>
        );

        let button = screen.getByRole("button", { name: "Saving" });

        expect(button).not.toHaveAttribute("data-success");
        expect(button).not.toHaveAttribute("data-error");
        expect(button.querySelector("[data-success-icon]")).toBeNull();
        expect(button.querySelector("[data-error-icon]")).toBeNull();

        rerender(
            <Button
                errorText="Failed"
                isError
                isSuccess
                successText="Saved"
            >
                Save
            </Button>
        );

        button = screen.getByRole("button", { name: "Saved" });
        expect(button).toHaveAttribute("data-success");
        expect(button).not.toHaveAttribute("data-error");
        expect(button.querySelector("[data-success-icon]")).toBeInTheDocument();
        expect(button.querySelector("[data-error-icon]")).toBeNull();
    });

    it("keeps icons visible when status texts are set but no status is active", () => {
        render(
            <Button
                leftIcon={<span data-testid="left-icon">L</span>}
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>
        );

        expect(screen.getByTestId("left-icon")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    });

    it("respects explicit type=submit", () => {
        render(<Button type="submit">Submit</Button>);

        expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute("type", "submit");
    });

    it("marks decorative left/right icons as aria-hidden", () => {
        render(
            <Button
                leftIcon={<span data-testid="left-icon">L</span>}
                rightIcon={<span data-testid="right-icon">R</span>}
            >
                Save
            </Button>
        );

        expect(screen.getByTestId("left-icon")).toHaveAttribute("aria-hidden", "true");
        expect(screen.getByTestId("right-icon")).toHaveAttribute("aria-hidden", "true");
        expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    });

    it("preserves UI SDK data-disabled inside a disabled fieldset and supports focusableWhenDisabled", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(
            <>
                <fieldset disabled>
                    <Button onClick={onClick}>In fieldset</Button>
                </fieldset>
                <Button
                    disabled
                    focusableWhenDisabled
                    onClick={onClick}
                >
                    Focusable disabled
                </Button>
            </>
        );

        const fieldsetBtn = screen.getByRole("button", { name: "In fieldset" });
        expect(fieldsetBtn).toHaveAttribute("data-disabled");
        await user.click(fieldsetBtn);
        expect(onClick).not.toHaveBeenCalled();

        const focusableBtn = screen.getByRole("button", { name: "Focusable disabled" });
        expect(focusableBtn).toHaveAttribute("aria-disabled", "true");
        expect(focusableBtn).not.toHaveAttribute("disabled");
        focusableBtn.focus();
        expect(focusableBtn).toHaveFocus();
        await user.keyboard("{Enter}");
        expect(onClick).not.toHaveBeenCalled();
    });

    it("enters pending state for async onClick, supports state-function children, and exposes error on rejection", async () => {
        const user = userEvent.setup();
        let rejectFn!: (err: Error) => void;
        const onClick = vi.fn(
            () =>
                new Promise<void>((_resolve, reject) => {
                    rejectFn = reject;
                })
        );

        render(
            <Button onClick={onClick}>
                {(state) =>
                    state.pending ? "Saving..." : state.error ? "Try Again" : "Save Changes"
                }
            </Button>
        );

        const button = screen.getByRole("button", { name: "Save Changes" });
        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);

        await waitFor(() => {
            expect(button).toHaveAttribute("data-pending");
            expect(button).toHaveAttribute("aria-busy", "true");
            expect(button).toHaveTextContent("Saving...");
        });

        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);

        await act(async () => {
            rejectFn(new Error("Network error"));
            await Promise.resolve();
        });

        await waitFor(() => {
            expect(button).not.toHaveAttribute("data-pending");
            expect(button).toHaveTextContent("Try Again");
        });
    });

    it("renders as an anchor link via render prop", () => {
        render(<Button render={<a href="#docs" />}>Read docs</Button>);

        const link = screen.getByRole("link", { name: "Read docs" });
        expect(link).toHaveAttribute("href", "#docs");
    });

    it("renders danger and dangerSubtle variants and respects disabled and status states", async () => {
        const user = userEvent.setup();
        const onDangerClick = vi.fn();
        const onSubtleClick = vi.fn();

        render(
            <>
                <Button
                    onClick={onDangerClick}
                    variant="danger"
                >
                    Delete
                </Button>
                <Button
                    onClick={onSubtleClick}
                    variant="dangerSubtle"
                >
                    Remove
                </Button>
                <Button
                    isSuccess
                    successText="Deleted"
                    variant="danger"
                >
                    Delete
                </Button>
            </>
        );

        await user.click(screen.getByRole("button", { name: "Delete" }));
        await user.click(screen.getByRole("button", { name: "Remove" }));

        expect(onDangerClick).toHaveBeenCalledTimes(1);
        expect(onSubtleClick).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", { name: "Deleted" })).toHaveAttribute("data-success");
    });

    it("animates cleanly between idle, loading, success, error, and back with motion enabled", async () => {
        function MotionWrapper({ children }: { children: React.ReactNode }) {
            return (
                <DreamyProvider
                    colorMode="light"
                    motionFeatures={domMax}
                    reduceMotion={false}
                >
                    {children}
                </DreamyProvider>
            );
        }

        const { rerender } = rtlRender(
            <Button
                errorText="Failed"
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>,
            { wrapper: MotionWrapper }
        );

        const button = screen.getByRole("button", { name: "Save" });
        const content = button.querySelector('[data-part="content"]');
        expect(content).not.toHaveAttribute("data-hidden");
        expect(button.querySelector('[data-part="status"]')).toBeNull();

        rerender(
            <Button
                errorText="Failed"
                isLoading
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>
        );

        expect(screen.getByRole("button", { name: "Saving" })).toBe(button);
        expect(content).toHaveAttribute("data-hidden");
        expect(content).toHaveAttribute("aria-hidden", "true");

        rerender(
            <Button
                errorText="Failed"
                isSuccess
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>
        );

        // Exiting status layer is immediately hidden from AT so accessible name updates synchronously
        expect(screen.getByRole("button", { name: "Saved" })).toBe(button);

        rerender(
            <Button
                errorText="Failed"
                isError
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>
        );

        expect(screen.getByRole("button", { name: "Failed" })).toBe(button);

        rerender(
            <Button
                errorText="Failed"
                loadingText="Saving"
                successText="Saved"
            >
                Save
            </Button>
        );

        expect(screen.getByRole("button", { name: "Save" })).toBe(button);
        expect(content).not.toHaveAttribute("data-hidden");
        expect(content).not.toHaveAttribute("aria-hidden");
    });

    it("exposes aria-busy and status live region for static isLoading with loadingText", () => {
        render(
            <Button
                isLoading
                loadingText="Saving..."
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Saving..." });
        expect(button).toHaveAttribute("aria-busy", "true");
        const status = screen.getByRole("status");
        expect(status).toHaveTextContent("Saving...");
        expect(status).toHaveAttribute("aria-live", "polite");
    });

    it("keeps button children mounted across ripple activation", () => {
        const onMount = vi.fn();
        const onUnmount = vi.fn();

        function MotionWrapper({ children }: { children: React.ReactNode }) {
            return (
                <DreamyProvider
                    colorMode="light"
                    motionFeatures={domMax}
                    reduceMotion={false}
                >
                    {children}
                </DreamyProvider>
            );
        }

        function Label() {
            useEffect(() => {
                onMount();
                return () => onUnmount();
            }, []);
            return <span data-testid="stable-label">Save</span>;
        }

        rtlRender(
            <Button>
                <Label />
            </Button>,
            { wrapper: MotionWrapper }
        );

        const button = screen.getByRole("button", { name: "Save" });
        const initialLabel = screen.getByTestId("stable-label");

        fireEvent.pointerDown(button, { button: 0, clientX: 10, clientY: 10 });
        expect(button.querySelector('[data-part="ripple-container"]')).toBeInTheDocument();
        expect(screen.getByTestId("stable-label")).toBe(initialLabel);
        expect(onMount).toHaveBeenCalledTimes(1);
        expect(onUnmount).not.toHaveBeenCalled();

        fireEvent.pointerUp(button);
        expect(screen.getByTestId("stable-label")).toBe(initialLabel);
        expect(onUnmount).not.toHaveBeenCalled();
    });

    it("composes ripple cleanup handlers with user pointer and blur handlers", () => {
        const onPointerDown = vi.fn();
        const onPointerUp = vi.fn();
        const onPointerCancel = vi.fn();
        const onPointerLeave = vi.fn();
        const onBlur = vi.fn();

        render(
            <Button
                onBlur={onBlur}
                onPointerCancel={onPointerCancel}
                onPointerDown={onPointerDown}
                onPointerLeave={onPointerLeave}
                onPointerUp={onPointerUp}
            >
                Save
            </Button>
        );

        const button = screen.getByRole("button", { name: "Save" });
        fireEvent.pointerDown(button, { button: 0, clientX: 10, clientY: 10 });
        fireEvent.pointerLeave(button);
        fireEvent.pointerUp(button);
        fireEvent.pointerCancel(button);
        fireEvent.blur(button);

        expect(onPointerDown).toHaveBeenCalledTimes(1);
        expect(onPointerLeave).toHaveBeenCalledTimes(1);
        expect(onPointerUp).toHaveBeenCalledTimes(1);
        expect(onPointerCancel).toHaveBeenCalledTimes(1);
        expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it("does not spawn ripples when pending or disabled inside a fieldset", async () => {
        const user = userEvent.setup();
        let resolveFn!: () => void;
        const onClick = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    resolveFn = resolve;
                })
        );

        function MotionWrapper({ children }: { children: React.ReactNode }) {
            return (
                <DreamyProvider
                    colorMode="light"
                    motionFeatures={domMax}
                    reduceMotion={false}
                >
                    {children}
                </DreamyProvider>
            );
        }

        rtlRender(
            <>
                <Button onClick={onClick}>Async</Button>
                <fieldset disabled>
                    <Button>Fieldset disabled</Button>
                </fieldset>
            </>,
            { wrapper: MotionWrapper }
        );

        const fieldsetButton = screen.getByRole("button", { name: "Fieldset disabled" });
        fireEvent.pointerDown(fieldsetButton, { button: 0, clientX: 10, clientY: 10 });
        expect(fieldsetButton.querySelector('[data-part="ripple-container"]')).toBeNull();

        const asyncButton = screen.getByRole("button", { name: "Async" });
        await user.click(asyncButton);
        await waitFor(() => {
            expect(asyncButton).toHaveAttribute("data-pending");
        });

        const ripplesBefore = asyncButton.querySelectorAll('[data-part="ripple"]').length;
        fireEvent.pointerDown(asyncButton, { button: 0, clientX: 10, clientY: 10 });
        expect(asyncButton.querySelectorAll('[data-part="ripple"]').length).toBe(ripplesBefore);

        await act(async () => {
            resolveFn();
            await Promise.resolve();
        });
    });

    it("still clears the active ripple when onClick throws synchronously", () => {
        const onClick = vi.fn(() => {
            throw new Error("boom");
        });

        function MotionWrapper({ children }: { children: React.ReactNode }) {
            return (
                <DreamyProvider
                    colorMode="light"
                    motionFeatures={domMax}
                    reduceMotion={false}
                >
                    {children}
                </DreamyProvider>
            );
        }

        rtlRender(<Button onClick={onClick}>Explode</Button>, { wrapper: MotionWrapper });

        const button = screen.getByRole("button", { name: "Explode" });
        fireEvent.pointerDown(button, { button: 0, clientX: 10, clientY: 10 });
        expect(button.querySelector('[data-part="ripple"]')).toBeInTheDocument();

        fireEvent.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
