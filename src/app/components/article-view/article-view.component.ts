import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	DestroyRef,
	ElementRef,
	OnInit,
	ViewChild,
	inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { Article, Annotation, TextSegment, AnnotationFormData } from '../../interfaces';
import { ArticleService } from '../../services';
import { AnnotationService } from '../../services';
import { ANNOTATION_COLORS, ANNOTATION_HIGHLIGHT_OPACITY, TOOLTIP_HIDE_DELAY_MS } from '../../constants';
import { buildTextSegments, getOffsetsFromRange, hexToRgba } from '../../utils';
import { AnnotationTooltipComponent } from '../annotation-tooltip/annotation-tooltip.component';
import { AnnotationFormPopupComponent } from '../annotation-form-popup/annotation-form-popup.component';

@Component({
	selector: 'app-article-view',
	imports: [AnnotationTooltipComponent, AnnotationFormPopupComponent],
	templateUrl: './article-view.component.html',
	styleUrl: './article-view.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleViewComponent implements OnInit {
	private readonly route = inject(ActivatedRoute);
	private readonly router = inject(Router);
	private readonly articleService = inject(ArticleService);
	private readonly annotationService = inject(AnnotationService);
	private readonly cdr = inject(ChangeDetectorRef);
	private readonly destroyRef = inject(DestroyRef);

	@ViewChild('contentEl') private readonly contentEl!: ElementRef<HTMLDivElement>;

	protected article: Article | null = null;
	protected segments: TextSegment[] = [];
	protected showAnnotationForm = false;
	protected formPosition = { top: 0, left: 0 };
	protected activeTooltip: Annotation | null = null;
	protected tooltipPosition = { top: 0, left: 0 };
	protected readonly colors = ANNOTATION_COLORS;

	private annotations: Annotation[] = [];
	private selectionStart = 0;
	private selectionEnd = 0;
	private tooltipHideTimeout: ReturnType<typeof setTimeout> | null = null;

	public ngOnInit(): void {
		const id = this.route.snapshot.paramMap.get('id');
		if (!id) {
			this.router.navigate(['/']);
			return;
		}

		this.article = this.articleService.getById(id) ?? null;
		if (!this.article) {
			this.router.navigate(['/']);
			return;
		}

		this.annotationService
			.getByArticleId(id)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe((annotations) => {
				this.annotations = annotations;
				this.segments = buildTextSegments(this.article!.content, annotations);
				this.cdr.markForCheck();
			});
	}

	protected onBack(): void {
		this.router.navigate(['/']);
	}

	protected onEdit(): void {
		if (this.article) {
			this.router.navigate(['/articles', this.article.id, 'edit']);
		}
	}

	protected onTextMouseUp(): void {
		const selection = window.getSelection();
		if (!selection || selection.isCollapsed || !this.article) {
			return;
		}

		const range = selection.getRangeAt(0);
		const container = this.contentEl.nativeElement;
		const offsets = getOffsetsFromRange(range, container);

		if (!offsets) {
			return;
		}

		this.selectionStart = offsets.start;
		this.selectionEnd = offsets.end;

		const rect = range.getBoundingClientRect();
		const containerRect = container.getBoundingClientRect();

		this.formPosition = {
			top: rect.bottom - containerRect.top + 8,
			left: rect.left - containerRect.left + rect.width / 2,
		};

		this.showAnnotationForm = true;
	}

	protected onSaveAnnotation(data: AnnotationFormData): void {
		if (!this.article) {
			return;
		}

		this.annotationService.create(
			this.article.id,
			this.selectionStart,
			this.selectionEnd,
			data.color,
			data.note,
		);

		this.showAnnotationForm = false;
		window.getSelection()?.removeAllRanges();
	}

	protected onCancelAnnotation(): void {
		this.showAnnotationForm = false;
	}

	protected onSegmentMouseEnter(event: MouseEvent, segment: TextSegment): void {
		if (segment.annotations.length === 0) {
			return;
		}

		this.cancelTooltipHide();

		const el = event.target as HTMLElement;
		const rect = el.getBoundingClientRect();
		const containerRect = this.contentEl.nativeElement.getBoundingClientRect();

		this.tooltipPosition = {
			top: rect.top - containerRect.top - 4,
			left: rect.left - containerRect.left + rect.width / 2,
		};
		this.activeTooltip = segment.annotations[0];
	}

	protected onSegmentMouseLeave(): void {
		this.scheduleTooltipHide();
	}

	protected onTooltipMouseEnter(): void {
		this.cancelTooltipHide();
	}

	protected onTooltipMouseLeave(): void {
		this.scheduleTooltipHide();
	}

	protected onDeleteAnnotation(annotation: Annotation): void {
		this.annotationService.delete(annotation.id);
		this.activeTooltip = null;
	}

	protected getSegmentStyle(segment: TextSegment): Record<string, string> {
		if (segment.annotations.length === 0) {
			return {};
		}

		const topAnnotation = segment.annotations[segment.annotations.length - 1];
		return {
			'border-bottom': `2px solid ${topAnnotation.color}`,
			'background-color': hexToRgba(topAnnotation.color, ANNOTATION_HIGHLIGHT_OPACITY),
			cursor: 'pointer',
		};
	}

	private scheduleTooltipHide(): void {
		this.tooltipHideTimeout = setTimeout(() => {
			this.activeTooltip = null;
			this.cdr.markForCheck();
		}, TOOLTIP_HIDE_DELAY_MS);
	}

	private cancelTooltipHide(): void {
		if (this.tooltipHideTimeout !== null) {
			clearTimeout(this.tooltipHideTimeout);
			this.tooltipHideTimeout = null;
		}
	}
}
