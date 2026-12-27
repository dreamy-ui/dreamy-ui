import { describe, expect, it } from "bun:test";
import { mapJsx, splitThemeRecipes } from "../src";

describe("mapJsx", () => {
    it("prepends the root namespace alongside dot-notation subcomponent entries", () => {
        expect(mapJsx("Card", ["Root", "Header", "Title"])).toEqual([
            "Card",
            "Card.Root",
            "Card.Header",
            "Card.Title"
        ]);
    });
});

describe("splitThemeRecipes", () => {
    it("adds missing root namespaces to compound slot recipes without duplicating entries", () => {
        const result = splitThemeRecipes({
            card: {
                className: "card",
                slots: ["root", "header", "title"],
                jsx: ["Card.Root", "Card.Header", "Card.Title"],
                base: {}
            },
            modal: {
                className: "modal",
                slots: ["root", "content"],
                jsx: ["Modal", "Modal.Root", "AlertDialog.Root"],
                base: {}
            },
            button: {
                className: "button",
                jsx: ["Button", "IconButton"],
                base: {}
            }
        });

        expect(result.slotRecipes.card?.jsx).toEqual([
            "Card",
            "Card.Root",
            "Card.Header",
            "Card.Title"
        ]);
        expect(result.slotRecipes.modal?.jsx).toEqual([
            "AlertDialog",
            "Modal",
            "Modal.Root",
            "AlertDialog.Root"
        ]);
        expect(result.recipes.button?.jsx).toEqual(["Button", "IconButton"]);
    });

    it("does not duplicate root namespace when already present", () => {
        const jsx = ["Popover", "Popover.Root", "Popover.Content"];
        const result = splitThemeRecipes({
            popover: {
                className: "popover",
                slots: ["content"],
                jsx,
                base: {}
            }
        });

        expect(result.slotRecipes.popover?.jsx).toEqual(jsx);
    });
});
