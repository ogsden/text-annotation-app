import type { Annotation } from './annotation.interface';

export interface TextSegment {
  readonly text: string;
  readonly annotations: Annotation[];
}
