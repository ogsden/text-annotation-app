import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { Annotation } from '../interfaces';
import { ANNOTATIONS_STORAGE_KEY } from '../constants';

@Injectable({ providedIn: 'root' })
export class AnnotationService {
	private readonly annotationsSubject = new BehaviorSubject<Annotation[]>(this.loadFromStorage());

	public getByArticleId(articleId: string): Observable<Annotation[]> {
		return this.annotationsSubject.pipe(
			map((all) => all.filter((annotation) => annotation.articleId === articleId)),
		);
	}

	public create(
		articleId: string,
		startOffset: number,
		endOffset: number,
		color: string,
		note: string,
	): Annotation {
		const annotation: Annotation = {
			id: crypto.randomUUID(),
			articleId,
			startOffset,
			endOffset,
			color,
			note,
		};

		this.persist([...this.annotationsSubject.value, annotation]);
		return annotation;
	}

	public delete(id: string): void {
		this.persist(this.annotationsSubject.value.filter((annotation) => annotation.id !== id));
	}

	public deleteByArticleId(articleId: string): void {
		this.persist(
			this.annotationsSubject.value.filter((annotation) => annotation.articleId !== articleId),
		);
	}

	private persist(annotations: Annotation[]): void {
		localStorage.setItem(ANNOTATIONS_STORAGE_KEY, JSON.stringify(annotations));
		this.annotationsSubject.next(annotations);
	}

	private loadFromStorage(): Annotation[] {
		try {
			const raw = localStorage.getItem(ANNOTATIONS_STORAGE_KEY);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	}
}
