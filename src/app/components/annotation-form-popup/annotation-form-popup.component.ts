import { ChangeDetectionStrategy, Component, OnInit, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AnnotationFormData } from '../../interfaces';

@Component({
	selector: 'app-annotation-form-popup',
	imports: [FormsModule],
	templateUrl: './annotation-form-popup.component.html',
	styleUrl: './annotation-form-popup.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnotationFormPopupComponent implements OnInit {
	readonly colors = input.required<readonly string[]>();

	readonly save = output<AnnotationFormData>();
	readonly cancel = output<void>();

	protected selectedColor = '';
	protected note = '';

	public ngOnInit(): void {
		this.selectedColor = this.colors()[0] ?? '';
	}

	protected selectColor(color: string): void {
		this.selectedColor = color;
	}

	protected onSave(): void {
		this.save.emit({ color: this.selectedColor, note: this.note.trim() });
	}

	protected onCancel(): void {
		this.cancel.emit();
	}
}
