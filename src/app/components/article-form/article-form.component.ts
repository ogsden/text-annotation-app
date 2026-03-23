import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ArticleService } from '../../services';

@Component({
	selector: 'app-article-form',
	imports: [FormsModule],
	templateUrl: './article-form.component.html',
	styleUrl: './article-form.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleFormComponent implements OnInit {
	private readonly route = inject(ActivatedRoute);
	private readonly router = inject(Router);
	private readonly articleService = inject(ArticleService);

	protected title = '';
	protected content = '';
	protected isEditMode = false;

	private articleId: string | null = null;

	public ngOnInit(): void {
		this.articleId = this.route.snapshot.paramMap.get('id');

		if (this.articleId) {
			const article = this.articleService.getById(this.articleId);

			if (article) {
				this.title = article.title;
				this.content = article.content;
				this.isEditMode = true;
			} else {
				this.router.navigate(['/']);
			}
		}
	}

	protected onSave(): void {
		const trimmedTitle = this.title.trim();
		const trimmedContent = this.content.trim();

		if (!trimmedTitle || !trimmedContent) {
			return;
		}

		if (this.isEditMode && this.articleId) {
			this.articleService.update(this.articleId, { title: trimmedTitle, content: trimmedContent });
			this.router.navigate(['/articles', this.articleId]);
		} else {
			const article = this.articleService.create(trimmedTitle, trimmedContent);
			this.router.navigate(['/articles', article.id]);
		}
	}

	protected onCancel(): void {
		if (this.isEditMode && this.articleId) {
			this.router.navigate(['/articles', this.articleId]);
		} else {
			this.router.navigate(['/']);
		}
	}
}
