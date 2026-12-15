import { inject, Injectable, signal } from '@angular/core';
import { DailyRecipe, StoredDaily, isRecipeSummary } from '@recipes/models/daily-recipe.model';
import { RecipeApiService, RequestOptions } from '../recipe-api/recipe-api.service';
import { NavService } from '@shared/services/nav/nav.service';
import { firstValueFrom, from, map, switchMap } from 'rxjs';
import { StorageService } from '@shared/services/storage/storage.service';
import { TranslateService } from '@shared/translate/translate.service';
import { Language } from '@shared/translate/language.model';

interface RecipeNavigationOptions {
  returnTo?: string;
}

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private readonly _api = inject(RecipeApiService);
  private readonly _nav = inject(NavService);
  private readonly _storage = inject(StorageService);
  private readonly _translate = inject(TranslateService);

  readonly recipes = signal<DailyRecipe[]>([]);

  readonly recipeSelected = signal<DailyRecipe | null>(null);

  private _dailyRequest = 0;

  async loadDailyRecipes() {
    const request = ++this._dailyRequest;
    const lang = await this._translate.whenReady();
    const stored = await this._getStoredDaily(lang);

    if (request !== this._dailyRequest) return;

    if (stored && this._isToday(stored.date)) {
      this.recipes.set(stored.recipes);
      return;
    }

    try {
      // Sin copia local la página muestra su propio estado de error con reintento: sin toast.
      const recetas = await firstValueFrom(this._api.getDailyRecipes({ silent: !stored }));
      if (request !== this._dailyRequest) return;
      this.recipes.set(recetas);
      await this._storeDaily(recetas, lang);
    } catch (error) {
      if (request !== this._dailyRequest) return;
      if (stored) {
        this.recipes.set(stored.recipes);
      } else {
        this.recipes.set([]);
        throw error;
      }
    }
  }

  loadRecipeDetail(sourceId: number, options?: RequestOptions) {
    return this._api.getRecipeDetail(sourceId, options);
  }

  loadSimilarRecipes(sourceId: number) {
    return this._api.getSimilarRecipes(sourceId);
  }

  refreshDailyRecipes() {
    const request = ++this._dailyRequest;
    return from(this._translate.whenReady()).pipe(
      switchMap(lang => this._api.getDailyRecipes().pipe(
        map(recipes => {
          if (request === this._dailyRequest) {
            this.recipes.set(recipes);
            void this._storeDaily(recipes, lang);
          }
          return recipes;
        }),
      )),
    );
  }

  refreshSimilarRecipes(sourceId: number, options?: RequestOptions) {
    return this._api.getSimilarRecipes(sourceId, options);
  }

  refreshRecipeDetail(sourceId: number, options?: RequestOptions) {
    return this._api.getRecipeDetail(sourceId, options);
  }

  refreshSearch(query: string, options?: RequestOptions) {
    return this._api.getRecipesByQuery(query, options);
  }

  searchRecipes(query: string) {
    this._nav.search(query);
  }

  selectRecipe(recipe: DailyRecipe) {
    this.recipeSelected.set(recipe);
  }

  openSimilarRecipes(
    recipe: DailyRecipe,
    options?: RecipeNavigationOptions,
  ) {
    this.selectRecipe(recipe);
    this.toSimilarRecipes(recipe.sourceId, options);
  }

  toSimilarRecipes(sourceId: number, options?: RecipeNavigationOptions) {
    this._nav.forward(`similar/${sourceId}`, {
      returnTo: options?.returnTo,
    });
  }

  toRecipeDetail(sourceId: number, options?: RecipeNavigationOptions) {
    this._nav.forward(`recipe/${sourceId}`, {
      returnTo: options?.returnTo,
    });
  }

  private async _getStoredDaily(lang: Language) {
    const stored = await this._storage.getItem<StoredDaily>(this._dailyKey(lang));
    if (stored && (typeof stored.date !== 'string' || !Array.isArray(stored.recipes) || !stored.recipes.every(isRecipeSummary))) {
      await this._storage.removeItem(this._dailyKey(lang));
      return null;
    }
    return stored;
  }

  private async _storeDaily(recipes: DailyRecipe[], lang: Language) {
    const daily: StoredDaily = {
      recipes,
      date: this._todayString(),
    };

    await this._storage.setItem(this._dailyKey(lang), daily);
  }

  private _isToday(date: string) {
    return date === this._todayString();
  }

  private _todayString() {
    return new Date().toISOString().split('T')[0];
  }

  private _dailyKey(lang: Language) {
    return `daily_recipes_${lang}`;
  }
}
