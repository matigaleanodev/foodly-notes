import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { firstValueFrom, of, Subject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ShoppingRecipesService } from './shopping-recipe.service';
import { RecipeApiService } from '@recipes/services/recipe-api/recipe-api.service';
import { FavoritesService } from '@shared/services/favorites/favorites.service';
import { ShoppingRecipe } from '@recipes/models/shopping-recipe.model';
import { DailyRecipe } from '@recipes/models/daily-recipe.model';

describe('ShoppingRecipesService (Vitest)', () => {
  let service: ShoppingRecipesService;

  const favoritesMock: DailyRecipe[] = [
    { sourceId: 1, title: 'Receta 1', image: '' },
    { sourceId: 2, title: 'Receta 2', image: '' },
  ];

  const shoppingRecipesMock: ShoppingRecipe[] = [
    { sourceId: 1, title: 'Receta 1', ingredients: [] },
    { sourceId: 2, title: 'Receta 2', ingredients: [] },
  ];

  const favoritesServiceMock = {
    favorites: signal<DailyRecipe[]>(favoritesMock),
  };

  const apiServiceMock = {
    getIngredientsForRecipes: vi.fn(),
  };

  beforeEach(() => {
    apiServiceMock.getIngredientsForRecipes.mockReset();
    apiServiceMock.getIngredientsForRecipes.mockReturnValue(
      of(shoppingRecipesMock),
    );

    TestBed.configureTestingModule({
      providers: [
        ShoppingRecipesService,
        { provide: FavoritesService, useValue: favoritesServiceMock },
        { provide: RecipeApiService, useValue: apiServiceMock },
      ],
    });

    service = TestBed.inject(ShoppingRecipesService);
  });

  it('creates the service', () => {
    expect(service).toBeTruthy();
  });

  it('sync loads new recipes based on favorites', async () => {
    await service.sync();

    // Sin recetas en pantalla la página muestra su estado de error: sin toast.
    expect(apiServiceMock.getIngredientsForRecipes).toHaveBeenCalledWith([1, 2], { silent: true });
    expect(service.recipes()).toEqual(shoppingRecipesMock);
  });

  it('keeps the error toast when a sync fails with recipes already on screen', async () => {
    service.recipes.set([shoppingRecipesMock[0]]);

    await service.sync();

    expect(apiServiceMock.getIngredientsForRecipes).toHaveBeenCalledWith(expect.any(Array), { silent: false });
  });

  it('refreshSync(false) skips the API when there are no new recipes', async () => {
    service.recipes.set(shoppingRecipesMock);

    const result = await firstValueFrom(service.refreshSync(false));

    expect(apiServiceMock.getIngredientsForRecipes).not.toHaveBeenCalled();
    expect(result).toEqual(shoppingRecipesMock);
  });

  it('refreshSync(true) forces a full reload', async () => {
    service.recipes.set([]);

    const result = await firstValueFrom(service.refreshSync(true));

    expect(apiServiceMock.getIngredientsForRecipes).toHaveBeenCalledWith([1, 2], { silent: false });
    expect(result).toEqual(shoppingRecipesMock);
  });

  it('getRecipe returns the recipe when present', () => {
    service.recipes.set(shoppingRecipesMock);

    const recipe = service.getRecipe(1);

    expect(recipe).toEqual(shoppingRecipesMock[0]);
  });

  it('getRecipe returns null when missing', () => {
    service.recipes.set(shoppingRecipesMock);

    const recipe = service.getRecipe(999);

    expect(recipe).toBeNull();
  });
  it('ignores a late response after a newer language refresh', async () => {
    const oldResponse = new Subject<ShoppingRecipe[]>();
    apiServiceMock.getIngredientsForRecipes.mockReturnValueOnce(oldResponse);
    const initial = service.sync();
    const latest = [{ sourceId: 1, title: 'Latest language', ingredients: [] }];
    apiServiceMock.getIngredientsForRecipes.mockReturnValueOnce(of(latest));
    await firstValueFrom(service.refreshSync(true));
    oldResponse.next(shoppingRecipesMock);
    oldResponse.complete();
    await initial;
    expect(service.recipes()).toEqual(latest);
  });

});
