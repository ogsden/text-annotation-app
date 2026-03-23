import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AsyncPipe, DatePipe } from '@angular/common';

import { ArticleService } from '../../services';
import { AnnotationService } from '../../services';
import { ARTICLE_PREVIEW_MAX_LENGTH } from '../../constants';

@Component({
	selector: 'app-article-list',
	imports: [AsyncPipe, DatePipe],
	templateUrl: './article-list.component.html',
	styleUrl: './article-list.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleListComponent {
	private readonly articleService = inject(ArticleService);
	private readonly annotationService = inject(AnnotationService);
	private readonly router = inject(Router);

	protected readonly articles$ = this.articleService.getAll();

	protected getPreview(content: string): string {
		return content.length > ARTICLE_PREVIEW_MAX_LENGTH
			? content.slice(0, ARTICLE_PREVIEW_MAX_LENGTH) + '...'
			: content;
	}

	protected onCreate(): void {
		this.router.navigate(['/articles', 'new']);
	}

	protected onView(id: string): void {
		this.router.navigate(['/articles', id]);
	}

	protected onEdit(id: string, event: Event): void {
		event.stopPropagation();
		this.router.navigate(['/articles', id, 'edit']);
	}

	protected onDelete(id: string, event: Event): void {
		event.stopPropagation();
		this.articleService.delete(id);
		this.annotationService.deleteByArticleId(id);
	}
}
