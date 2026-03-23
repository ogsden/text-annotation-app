import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Annotation } from '../../interfaces';

@Component({
	selector: 'app-annotation-tooltip',
	templateUrl: './annotation-tooltip.component.html',
	styleUrl: './annotation-tooltip.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnotationTooltipComponent {
	readonly annotation = input.required<Annotation>();

	readonly deleteAnnotation = output<Annotation>();
	readonly tooltipMouseEnter = output<void>();
	readonly tooltipMouseLeave = output<void>();

	protected onDelete(event: Event): void {
		event.stopPropagation();
		this.deleteAnnotation.emit(this.annotation());
	}
}
