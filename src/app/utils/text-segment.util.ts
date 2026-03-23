import type { Annotation } from '../interfaces/annotation.interface';
import type { TextSegment } from '../interfaces/text-segment.interface';

export function buildTextSegments(text: string, annotations: Annotation[]): TextSegment[] {
    if (annotations.length === 0) {
    return [{ text, annotations: [] }];
    }

    const breakpoints = new Set<number>([0, text.length]);

    for (const annotation of annotations) {
    breakpoints.add(Math.max(0, Math.min(annotation.startOffset, text.length)));
    breakpoints.add(Math.max(0, Math.min(annotation.endOffset, text.length)));
    }

    const sorted = Array.from(breakpoints).sort((a, b) => a - b);

    return sorted.slice(0, -1).map((segStart, i) => {
    const segEnd = sorted[i + 1];
    return {
        text: text.substring(segStart, segEnd),
        annotations: annotations.filter(
        (ann) => ann.startOffset <= segStart && ann.endOffset >= segEnd,
        ),
    };
    });
}
