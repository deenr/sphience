import { Injectable } from '@angular/core';
import { ArticleCategory } from '@shared/models/article/enums/article-category.enum';
import { UserRole } from '@shared/models/user/enums/user-role.enum';
import { UserStatus } from '@shared/models/user/enums/user-status.enum';
import { Observable, defer, delay, of } from 'rxjs';

export interface DemoUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  joined: string;
  role: UserRole;
  status: UserStatus;
}

export interface DemoArticle {
  id: string;
  title: string;
  subtitle: string;
  authorId: string;
  published: string;
  categories: ArticleCategory[];
  image: string;
  content: any[];
}

export interface DemoData {
  version: number;
  users: DemoUser[];
  articles: DemoArticle[];
  /** Images uploaded in this browser, as data URLs keyed by file name. */
  images?: Record<string, string>;
}

/**
 * Stands in for the backend. On the first visit the seed file is copied into local storage,
 * after which every read and write happens there.
 */
@Injectable({
  providedIn: 'root'
})
export class DemoDbService {
  public static readonly DEMO_USER_ID = 'demo-admin';

  private readonly STORAGE_KEY = 'sphience.demo-db';
  private readonly SEED_URL = 'assets/demo/seed.json';

  private data: DemoData;

  public constructor() {
    // Keeps a second open tab from overwriting changes with its older copy.
    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key === this.STORAGE_KEY && event.newValue) {
        this.data = JSON.parse(event.newValue);
      }
    });
  }

  public async init(): Promise<void> {
    const stored = this.read();
    if (stored) {
      this.data = stored;
      return;
    }

    const response = await fetch(this.SEED_URL);
    if (!response.ok) {
      throw new Error(`Could not load the demo data (${response.status})`);
    }

    this.data = await response.json();
    this.write(this.data);
  }

  public get snapshot(): DemoData {
    return this.data;
  }

  /** Emits a copy of the selected data asynchronously, like a request would. */
  public select<T>(selector: (data: DemoData) => T): Observable<T> {
    return defer(() => of(structuredClone(selector(this.data)))).pipe(delay(0));
  }

  /** Applies a change and saves it. Nothing changes if the mutation or the save fails. */
  public mutate<T>(mutation: (data: DemoData) => T): Observable<T> {
    return defer(() => {
      const next = structuredClone(this.data);
      const result = mutation(next);
      this.write(next);
      this.data = next;

      return of(result);
    }).pipe(delay(0));
  }

  public reset(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  private read(): DemoData | null {
    try {
      const data: DemoData = JSON.parse(localStorage.getItem(this.STORAGE_KEY));
      return data?.version === 1 ? data : null;
    } catch {
      return null;
    }
  }

  private write(data: DemoData): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }
}
