import { Injectable } from '@angular/core';
import { Article, ArticleOverview, Author } from '@shared/models/article/interfaces/article.interface';
import { parseArticleContent } from '@shared/models/article/utils/article-content.utils';
import { Observable, map } from 'rxjs';
import { Articles } from '../articles/articles.interface';
import { DemoArticle, DemoData, DemoDbService } from './demo-db.service';

@Injectable({
  providedIn: 'root'
})
export class LocalArticlesService implements Articles {
  public constructor(private readonly db: DemoDbService) {}

  public getOverview(): Observable<ArticleOverview[]> {
    return this.db.select((data) =>
      [...data.articles]
        .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
        .map(({ content, authorId, published, ...article }) => ({ ...article, author: this.toAuthor(data, authorId), published: new Date(published) }))
    );
  }

  public getAll(): Observable<Article[]> {
    return this.db.select((data) => data.articles.map((article) => this.toArticle(data, article)));
  }

  public getById(id: string): Observable<Article> {
    return this.db
      .select((data) => {
        const article = data.articles.find((item) => item.id === id);
        return article ? this.toArticle(data, article) : null;
      })
      .pipe(
        map((article) => {
          if (!article) throw new Error(`Article ${id} not found`);
          return article;
        })
      );
  }

  public add(article: Article): Observable<string> {
    return this.db.mutate((data) => {
      let id = article.id;
      for (let suffix = 2; data.articles.some((item) => item.id === id); suffix++) {
        id = `${article.id}-${suffix}`;
      }
      data.articles.push(this.toStoredArticle({ ...article, id }));
      return id;
    });
  }

  public update(article: Article): Observable<string> {
    return this.db.mutate((data) => {
      data.articles = data.articles.map((item) => (item.id === article.id ? this.toStoredArticle(article) : item));
      return article.id;
    });
  }

  public delete(id: string): Observable<string> {
    return this.db.mutate((data) => {
      data.articles = data.articles.filter((item) => item.id !== id);
      return id;
    });
  }

  private toArticle(data: DemoData, { authorId, published, content, ...article }: DemoArticle): Article {
    const authors = data.users.map((user) => this.toAuthor(data, user.id));
    const blocks = content.map((block) => (block.authorId && !authors.some((author) => author.id === block.authorId) ? { ...block, authorId: null, author: { id: null } } : block));

    return {
      ...article,
      author: this.toAuthor(data, authorId),
      published: new Date(published),
      content: parseArticleContent(blocks, [...authors, this.toAuthor(data, null)])
    };
  }

  private toStoredArticle({ id, title, subtitle, author, published, categories, image, content }: Article): DemoArticle {
    return {
      id,
      title,
      subtitle,
      authorId: author.id,
      published: new Date(published).toISOString(),
      categories,
      image,
      content: content.map((block: any) => (block.author ? { type: block.type, quote: block.quote, authorId: block.author.id } : block))
    };
  }

  /** Articles outlive a deleted author. */
  private toAuthor(data: DemoData, id: string): Author {
    const user = data.users.find((item) => item.id === id);
    if (!user) {
      return { id: null, firstName: 'Former', lastName: 'member', email: '' };
    }

    const { firstName, lastName, email } = user;
    return { id, firstName, lastName, email };
  }
}
