export const CLIENT_CARD_DATA = Array.from({ length: 200 }, (_, i) => ({
    id: i,
    title: `Card ${i}`,
    tag: `Tag ${i % 5}`,
    summary: `Summary description for benchmark item ${i}.`,
    body: `Detailed body copy for interactive client benchmark card number ${i}.`
}));

export const CLIENT_BOX_INDICES = Array.from({ length: 1000 }, (_, i) => i);
export const CLIENT_BUTTON_INDICES = Array.from({ length: 500 }, (_, i) => i);
export const CLIENT_SWITCH_INDICES = Array.from({ length: 100 }, (_, i) => i);
