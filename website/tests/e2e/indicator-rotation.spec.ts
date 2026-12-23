import { expect, type Locator, test } from "@playwright/test";
import {
    expectNoStoryErrors,
    gotoStory,
    waitForStoryContent,
    watchForStoryErrors
} from "./storybook";

async function getRotationDegrees(locator: Locator): Promise<number> {
    return locator.evaluate((element) => {
        const transform = getComputedStyle(element).transform;
        if (!transform || transform === "none") return 0;

        const match = transform.match(/^matrix\(([^)]+)\)$/);
        if (!match) {
            throw new Error(`Unexpected transform value: ${transform}`);
        }

        const [a, b] = match[1].split(",").map((part) => Number.parseFloat(part.trim()));
        const radians = Math.atan2(b, a);
        const degrees = Math.round((radians * 180) / Math.PI);
        return ((degrees % 360) + 360) % 360;
    });
}

async function expectRotation(locator: Locator, expectedDegrees: 0 | 180) {
    await expect
        .poll(() => getRotationDegrees(locator), { timeout: 3000 })
        .toBe(expectedDegrees);
}

async function assertSelectRotationCycle(
    trigger: Locator,
    optionToPick: Locator
) {
    const indicator = trigger.locator(".select__indicator");
    await expect(indicator).toBeVisible();

    await expect(trigger).not.toHaveAttribute("data-open");
    await expectRotation(indicator, 0);

    await trigger.click();
    await expect(trigger).toHaveAttribute("data-open", "");
    await expectRotation(indicator, 180);

    await optionToPick.click();
    await expect(trigger).not.toHaveAttribute("data-open");
    await expectRotation(indicator, 0);
}

async function assertAutocompleteRotationCycle(
    inputOrTrigger: Locator,
    indicatorTrigger: Locator,
    optionToPick: Locator
) {
    const indicator = indicatorTrigger.locator(".autocomplete__indicator");
    await expect(indicator).toBeVisible();

    await expect(indicatorTrigger).not.toHaveAttribute("data-open");
    await expectRotation(indicator, 0);

    await inputOrTrigger.click();
    await expect(indicatorTrigger).toHaveAttribute("data-open", "");
    await expectRotation(indicator, 180);

    await optionToPick.click();
    await expect(indicatorTrigger).not.toHaveAttribute("data-open");
    await expectRotation(indicator, 0);
}

async function assertAccordionRotationCycle(trigger: Locator) {
    const icon = trigger.locator(".accordion__icon");
    await expect(icon).toBeVisible();

    await expect(trigger).not.toHaveAttribute("data-open");
    await expectRotation(icon, 0);

    await trigger.click();
    await expect(trigger).toHaveAttribute("data-open", "");
    await expectRotation(icon, 180);

    await trigger.click();
    await expect(trigger).not.toHaveAttribute("data-open");
    await expectRotation(icon, 0);
}

test.describe("Chevron indicator rotation across component combinations", () => {
    test.setTimeout(60_000);

    test("rotates standalone Select, Autocomplete, and Accordion indicators between 0deg and 180deg", async ({
        page
    }) => {
        const errors = watchForStoryErrors(page);
        await gotoStory(page, "indicator-rotation--standalone");
        await waitForStoryContent(page);

        await assertSelectRotationCycle(
            page.getByTestId("standalone-select-outline"),
            page.getByRole("option", { name: "Inter" })
        );
        await assertSelectRotationCycle(
            page.getByTestId("standalone-select-solid"),
            page.getByRole("option", { name: "Geist" })
        );

        const disabledTrigger = page.getByTestId("standalone-select-disabled");
        await expect(disabledTrigger).toBeDisabled();
        await expectRotation(disabledTrigger.locator(".select__indicator"), 0);

        const autoInput = page.getByTestId("standalone-autocomplete-input");
        const autoInlineTrigger = autoInput
            .locator("..")
            .locator("[data-slot='combobox-trigger']");
        await assertAutocompleteRotationCycle(
            autoInput,
            autoInlineTrigger,
            page.getByRole("option", { name: "London" })
        );

        const autoStandaloneTrigger = page.getByTestId("standalone-autocomplete-trigger");
        await assertAutocompleteRotationCycle(
            autoStandaloneTrigger,
            autoStandaloneTrigger,
            page.getByRole("option", { name: "Tokyo" })
        );

        await assertAccordionRotationCycle(page.getByTestId("standalone-accordion-outline"));
        await assertAccordionRotationCycle(page.getByTestId("standalone-accordion-cards"));

        await expectNoStoryErrors(page, errors);
    });

    test("rotates Select, Autocomplete, and Accordion indicators properly inside an open Drawer", async ({
        page
    }) => {
        const errors = watchForStoryErrors(page);
        await gotoStory(page, "indicator-rotation--in-drawer");
        await waitForStoryContent(page);

        await page.getByTestId("open-drawer").click();
        const drawerContent = page.getByTestId("drawer-content");
        await expect(drawerContent).toBeVisible();
        await expect(drawerContent).toHaveAttribute("data-open", "");

        const drawerSelectTrigger = page.getByTestId("drawer-select-trigger");
        await assertSelectRotationCycle(
            drawerSelectTrigger,
            page.getByRole("option", { name: "Inter" })
        );

        // Also verify closing via Escape returns chevron to 0deg
        await drawerSelectTrigger.click();
        await expectRotation(drawerSelectTrigger.locator(".select__indicator"), 180);
        await page.keyboard.press("Escape");
        await expect(drawerSelectTrigger).not.toHaveAttribute("data-open");
        await expectRotation(drawerSelectTrigger.locator(".select__indicator"), 0);

        const drawerAutoInput = page.getByTestId("drawer-autocomplete-input");
        const drawerAutoTrigger = drawerAutoInput
            .locator("..")
            .locator("[data-slot='combobox-trigger']");
        await assertAutocompleteRotationCycle(
            drawerAutoInput,
            drawerAutoTrigger,
            page.getByRole("option", { name: "London" })
        );

        const drawerAccordionTrigger = page.getByTestId("drawer-accordion-trigger");
        const drawerAccordionIcon = drawerAccordionTrigger.locator(".accordion__icon");
        await expectRotation(drawerAccordionIcon, 0);

        await drawerAccordionTrigger.click();
        await expectRotation(drawerAccordionIcon, 180);

        await assertSelectRotationCycle(
            page.getByTestId("drawer-accordion-select-trigger"),
            page.getByRole("option", { name: "Geist" })
        );

        await drawerAccordionTrigger.click();
        await expectRotation(drawerAccordionIcon, 0);

        await expectNoStoryErrors(page, errors);
    });

    test("rotates Select, Autocomplete, and Accordion indicators properly inside an open Modal", async ({
        page
    }) => {
        const errors = watchForStoryErrors(page);
        await gotoStory(page, "indicator-rotation--in-modal");
        await waitForStoryContent(page);

        await page.getByTestId("open-modal").click();
        const modalContent = page.getByTestId("modal-content");
        await expect(modalContent).toBeVisible();
        await expect(modalContent).toHaveAttribute("data-open", "");

        await assertSelectRotationCycle(
            page.getByTestId("modal-select-trigger"),
            page.getByRole("option", { name: "Inter" })
        );

        const modalAutoInput = page.getByTestId("modal-autocomplete-input");
        const modalAutoTrigger = modalAutoInput
            .locator("..")
            .locator("[data-slot='combobox-trigger']");
        await assertAutocompleteRotationCycle(
            modalAutoInput,
            modalAutoTrigger,
            page.getByRole("option", { name: "Tokyo" })
        );

        await assertAccordionRotationCycle(page.getByTestId("modal-accordion-trigger"));

        await expectNoStoryErrors(page, errors);
    });

    test("rotates Select, Autocomplete, and Accordion indicators properly inside an open Popover", async ({
        page
    }) => {
        const errors = watchForStoryErrors(page);
        await gotoStory(page, "indicator-rotation--in-popover");
        await waitForStoryContent(page);

        await page.getByTestId("open-popover").click();
        const popoverContent = page.getByTestId("popover-content");
        await expect(popoverContent).toBeVisible();
        await expect(popoverContent).toHaveAttribute("data-open", "");

        await assertSelectRotationCycle(
            page.getByTestId("popover-select-trigger"),
            page.getByRole("option", { name: "Geist" })
        );

        const popoverAutoInput = page.getByTestId("popover-autocomplete-input");
        const popoverAutoTrigger = popoverAutoInput
            .locator("..")
            .locator("[data-slot='combobox-trigger']");
        await assertAutocompleteRotationCycle(
            popoverAutoInput,
            popoverAutoTrigger,
            page.getByRole("option", { name: "New York" })
        );

        await assertAccordionRotationCycle(page.getByTestId("popover-accordion-trigger"));

        await expectNoStoryErrors(page, errors);
    });

    test("rotates Select, Autocomplete, and nested Accordion indicators properly inside Tabs and expanded Accordion", async ({
        page
    }) => {
        const errors = watchForStoryErrors(page);
        await gotoStory(page, "indicator-rotation--in-accordion-and-tabs");
        await waitForStoryContent(page);

        const outerTrigger = page.getByTestId("outer-accordion-trigger");
        await expect(outerTrigger).toHaveAttribute("data-open", "");
        await expectRotation(outerTrigger.locator(".accordion__icon"), 180);

        await assertSelectRotationCycle(
            page.getByTestId("accordion-select-trigger"),
            page.getByRole("option", { name: "Inter" })
        );

        const accAutoInput = page.getByTestId("accordion-autocomplete-input");
        const accAutoTrigger = accAutoInput
            .locator("..")
            .locator("[data-slot='combobox-trigger']");
        await assertAutocompleteRotationCycle(
            accAutoInput,
            accAutoTrigger,
            page.getByRole("option", { name: "London" })
        );

        await assertAccordionRotationCycle(page.getByTestId("inner-accordion-trigger"));

        await expectNoStoryErrors(page, errors);
    });

    test("rotates Select and Autocomplete indicators properly inside an open HoverCard", async ({
        page
    }) => {
        const errors = watchForStoryErrors(page);
        await gotoStory(page, "indicator-rotation--in-hover-card");
        await waitForStoryContent(page);

        await page.getByTestId("open-hovercard").click();
        const hoverCardContent = page.getByTestId("hovercard-content");
        await expect(hoverCardContent).toBeVisible();
        await expect(hoverCardContent).toHaveAttribute("data-open", "");

        await assertSelectRotationCycle(
            page.getByTestId("hovercard-select-trigger"),
            page.getByRole("option", { name: "Geist" })
        );

        const hoverAutoInput = page.getByTestId("hovercard-autocomplete-input");
        const hoverAutoTrigger = hoverAutoInput
            .locator("..")
            .locator("[data-slot='combobox-trigger']");
        await assertAutocompleteRotationCycle(
            hoverAutoInput,
            hoverAutoTrigger,
            page.getByRole("option", { name: "Tokyo" })
        );

        await expectNoStoryErrors(page, errors);
    });
});
