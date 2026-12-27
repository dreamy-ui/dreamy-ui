import { beforeAll, describe, expect, it } from "bun:test";
import { runPandaTransformCheck } from "./check-panda-transform.mjs";

type TransformReport = Awaited<ReturnType<typeof runPandaTransformCheck>>;

describe("Panda CSS transform: true compatibility", () => {
    let report: TransformReport;

    beforeAll(async () => {
        report = await runPandaTransformCheck();
    }, 30_000);

    it("builds every exported component with zero broken or partial transforms", () => {
        expect(report.counts.total).toBeGreaterThan(500);
        expect(report.counts.broken).toBe(0);
        expect(report.counts.partial).toBe(0);
        expect(report.cssBytes).toBeGreaterThan(0);
    });

    it("transforms Link, MotionBox, MotionFlex, Span, and Scale while keeping their tags", () => {
        const byName = new Map(report.components.map((c) => [c.component, c]));
        for (const name of ["Link", "MotionBox", "MotionFlex", "Span", "Scale"]) {
            const entry = byName.get(name);
            expect(entry).toBeDefined();
            expect(entry?.status).toBe("transformed-style-props");
        }
    });

    it("transforms compound slot-recipe subcomponents including AlertDialog, Autocomplete, Card, Modal, PinInput, Popover.Anchor, Slider.Value, and RangeSlider.Value", () => {
        const byName = new Map(report.components.map((c) => [c.component, c]));
        for (const name of [
            "Accordion.Root",
            "Accordion.Trigger",
            "AlertDialog.Root",
            "AlertDialog.Trigger",
            "AlertDialog.Title",
            "AlertDialog.Description",
            "AlertDialog.Close",
            "AlertDialog.Shortcut",
            "Autocomplete.Root",
            "Autocomplete.Group",
            "Autocomplete.Trigger",
            "Autocomplete.Chips",
            "Card.Root",
            "Card.Header",
            "Card.Title",
            "Command.DialogTrigger",
            "Command.DialogShortcut",
            "Field.Root",
            "Field.Set",
            "Field.Legend",
            "Field.Group",
            "Field.Control",
            "Field.Label",
            "Field.RequiredIndicator",
            "Field.Error",
            "Field.ErrorIcon",
            "Field.Hint",
            "List.Root",
            "List.Item",
            "Modal.Root",
            "Modal.Content",
            "Pagination.PageText",
            "PinInput.Root",
            "PinInput.Group",
            "PinInput.Separator",
            "PinInput.Field",
            "Popover.Anchor",
            "RangeSlider.Value",
            "Slider.Value"
        ]) {
            const entry = byName.get(name);
            expect(entry).toBeDefined();
            expect(entry?.status).toBe("transformed-style-props");
        }
    });

    it("transforms AvatarImage, AvatarFallback, and AvatarGroup", () => {
        const byName = new Map(report.components.map((c) => [c.component, c]));
        for (const name of ["Avatar", "AvatarImage", "AvatarFallback", "AvatarGroup"]) {
            expect(byName.get(name)?.status).toBe("transformed-style-props");
        }
    });

    it("passes all required edge cases (Link, Motion, Span, Scale, Button, Card, Modal/AlertDialog)", () => {
        const byId = new Map(report.edgeCases.map((e) => [e.id, e]));
        for (const id of [
            "link-basic",
            "link-external-render",
            "motion-box",
            "motion-flex",
            "span",
            "scale",
            "button-variant-class",
            "card-compound",
            "modal-alert-dialog"
        ]) {
            expect(byId.get(id)?.ok).toBe(true);
        }
    });

    it("only leaves known un-transformable components untouched (defineRecipe dot names and non-styled helpers)", () => {
        const notTransformed = report.components
            .filter((c) => c.status === "not-transformed")
            .map((c) => c.component)
            .sort();

        expect(notTransformed).toEqual([
            "CheckboxIcon",
            "Command.Items",
            "Command.Page",
            "MenuUiProvider",
            "Pagination.Context",
            "Pagination.Items",
            "Ripple",
            "Snippet.CheckIcon",
            "Snippet.CopyIcon",
            "StatusIcon",
            "ToastManager"
        ]);
    });
});
