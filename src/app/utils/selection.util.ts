export interface SelectionOffsets {
    readonly start: number;
    readonly end: number;
}

export function getOffsetsFromRange(range: Range, container: HTMLElement): SelectionOffsets | null {
    const preRange = document.createRange();
    preRange.selectNodeContents(container);
    preRange.setEnd(range.startContainer, range.startOffset);
    const start = preRange.toString().length;

    preRange.setEnd(range.endContainer, range.endOffset);
    const end = preRange.toString().length;

    return start < end ? { start, end } : null;
}
