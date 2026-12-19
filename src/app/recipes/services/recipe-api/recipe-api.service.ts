import { Injectable, computed, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { SKIP_ERROR_TOAST } from '@shared/interceptors/error-interceptor';
import { concatMap, from, map, Observable, of, reduce, switchMap } from 'rxjs';

import { DailyRecipe, isRecipeSummary } from '@recipes/models/daily-recipe.model';
import { RecipeDetail } from '@recipes/models/recipe-detail.model';
import { SimilarRecipe } from '@recipes/models/similar-recipe.model';
import { ShoppingRecipe } from '@recipes/models/shopping-recipe.model';
import { environment } from '@env/environment';
import { SearchRecipe } from '@recipes/models/search-recipe.model';
import { TranslateService } from '@shared/translate/translate.service';
import { Language } from '@shared/translate/language.model';

interface RecipeSummaryResponse {
  sourceId: number;
  title: string;
  image?: string | null;
}

/** `silent`: la pantalla muestra su propio estado de error con reintento, así que no se agrega un toast. */
export interface RequestOptions {
  silent?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class RecipeApiService {
  private readonly http = inject(HttpClient);
  private readonly translate = inject(TranslateService);
  private readonly baseUrl = environment.API_URL;

  readonly lang = computed<'en' | 'es'>(() => {
    const currentLang = this.translate.currentLang();
    if (!currentLang) return 'en';

    return currentLang === Language.ES ? 'es' : 'en';
  });

  getDailyRecipes(options?: RequestOptions): Observable<DailyRecipe[]> {
    return this.withReadyLanguage((lang) =>
      this.http
        .get<RecipeSummaryResponse[]>(`${this.baseUrl}/recipes/daily`, {
          params: {
            lang,
          },
          context: this.context(options),
        })
        .pipe(
          map((recipes) =>
            this.normalizeSummaries(recipes),
          ),
        ),
    );
  }

  getRecipeDetail(sourceId: number, options?: RequestOptions): Observable<RecipeDetail> {
    return this.withReadyLanguage((lang) =>
      this.http
        .get<RecipeDetail>(`${this.baseUrl}/recipes/${sourceId}`, {
          params: {
            lang,
          },
          context: this.context(options),
        })
        // La API omite `image` cuando no hay una URL válida; el cliente exige string.
        .pipe(map((recipe) => ({ ...recipe, image: recipe.image ?? '' }))),
    );
  }

  getSimilarRecipes(sourceId: number, options?: RequestOptions): Observable<SimilarRecipe[]> {
    return this.withReadyLanguage((lang) =>
      this.http
        .get<RecipeSummaryResponse[]>(
          `${this.baseUrl}/recipes/${sourceId}/similar`,
          {
            params: {
              lang,
            },
            context: this.context(options),
          },
        )
        .pipe(
          map((recipes) =>
            this.normalizeSummaries(recipes),
          ),
        ),
    );
  }

  getIngredientsForRecipes(sourceIds: number[], options?: RequestOptions): Observable<ShoppingRecipe[]> {
    const uniqueIds = [...new Set(sourceIds)];
    const batches: number[][] = [];
    for (let offset = 0; offset < uniqueIds.length; offset += 20) {
      batches.push(uniqueIds.slice(offset, offset + 20));
    }
    if (!batches.length) return of([]);
    return this.withReadyLanguage(lang => from(batches).pipe(
      concatMap((batch) =>
        this.http.post<ShoppingRecipe[]>(`${this.baseUrl}/recipes/ingredients`, {
          sourceIds: batch,
          lang,
        }, { context: this.context(options) }),
      ),
      reduce((recipes, batch) => [...recipes, ...batch], [] as ShoppingRecipe[]),
    ));
  }

  getRecipesByQuery(query: string, options?: RequestOptions): Observable<SearchRecipe[]> {
    const q = query.trim();
    if (!q) {
      return of([]);
    }

    return this.withReadyLanguage((lang) => {
      const params = new HttpParams().set('q', q).set('lang', lang);

      return this.http
        .get<RecipeSummaryResponse[]>(`${this.baseUrl}/recipes/search`, {
          params,
          context: this.context(options),
        })
        .pipe(
          map((recipes) =>
            this.normalizeSummaries(recipes),
          ),
        );
    });
  }

  private context(options?: RequestOptions) {
    return new HttpContext().set(SKIP_ERROR_TOAST, options?.silent ?? false);
  }

  private normalizeSummaries(recipes: unknown): DailyRecipe[] {
    if (!Array.isArray(recipes)) throw new Error('Invalid recipe list');
    return recipes.map(value => {
      const recipe = value && typeof value === 'object' ? { ...value, image: value.image ?? '' } : value;
      if (!isRecipeSummary(recipe)) throw new Error('Invalid recipe summary');
      return { sourceId: recipe.sourceId, title: recipe.title, image: recipe.image };
    });
  }

  private withReadyLanguage<T>(
    requestFactory: (lang: 'en' | 'es') => Observable<T>,
  ): Observable<T> {
    return from(this.translate.whenReady()).pipe(
      switchMap(() => requestFactory(this.lang())),
    );
  }
}
