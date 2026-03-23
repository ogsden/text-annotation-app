import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { Article } from '../interfaces';
import { ARTICLES_STORAGE_KEY } from '../constants';

@Injectable({ providedIn: 'root' })
export class ArticleService {
	private readonly articlesSubject = new BehaviorSubject<Article[]>(this.loadFromStorage());

	public getAll(): Observable<Article[]> {
		return this.articlesSubject.asObservable();
	}

	public getById(id: string): Article | undefined {
		return this.articlesSubject.value.find((article) => article.id === id);
	}

	public create(title: string, content: string): Article {
		const now = Date.now();
		const article: Article = {
			id: crypto.randomUUID(),
			title,
			content,
			createdAt: now,
			updatedAt: now,
		};

		this.persist([...this.articlesSubject.value, article]);
		return article;
	}

	public update(id: string, changes: Partial<Pick<Article, 'title' | 'content'>>): void {
		const updated = this.articlesSubject.value.map((article) =>
			article.id === id ? { ...article, ...changes, updatedAt: Date.now() } : article,
		);
		this.persist(updated);
	}

	public delete(id: string): void {
		this.persist(this.articlesSubject.value.filter((article) => article.id !== id));
	}

	private persist(articles: Article[]): void {
		localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articles));
		this.articlesSubject.next(articles);
	}

	private loadFromStorage(): Article[] {
		try {
			const raw = localStorage.getItem(ARTICLES_STORAGE_KEY);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	}
}
