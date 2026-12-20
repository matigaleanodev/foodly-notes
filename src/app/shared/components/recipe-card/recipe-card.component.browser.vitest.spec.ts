import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RecipeCardComponent } from './recipe-card.component';
import { FavoritesService } from '@shared/services/favorites/favorites.service';
import { DailyRecipe } from '@recipes/models/daily-recipe.model';
import { TranslatePipeStub } from '@shared/mocks/translate-pipe.mock';
import { IonicStorageMock } from '@shared/mocks/ionic-storage.mock';

import { Storage } from '@ionic/storage-angular';

describe('RecipeCardComponent (Vitest)', () => {
  let component: RecipeCardComponent;
  let fixture: ComponentFixture<RecipeCardComponent>;

  const recipeMock: DailyRecipe = {
    sourceId: 1,
    title: 'Receta test',
    image: 'jpg',
  };

  const favoritesServiceMock = {
    isFavorite: vi.fn(),
  };

  beforeEach(async () => {
    favoritesServiceMock.isFavorite.mockReset();
    favoritesServiceMock.isFavorite.mockReturnValue(false);

    await TestBed.configureTestingModule({
      imports: [RecipeCardComponent, TranslatePipeStub],
      providers: [
        { provide: Storage, useClass: IonicStorageMock },
        { provide: FavoritesService, useValue: favoritesServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RecipeCardComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('recipe', recipeMock);
    fixture.detectChanges();
  });

  it('creates the component', () => {
    expect(component).toBeTruthy();
  });

  it('reports whether the recipe is a favorite', () => {
    favoritesServiceMock.isFavorite.mockReturnValue(true);

    fixture.componentRef.setInput('recipe', { ...recipeMock });
    fixture.detectChanges();

    expect(favoritesServiceMock.isFavorite).toHaveBeenCalledWith(1);
    expect(component.isFavorite()).toBe(true);
  });

  it('exposes the recipe image', () => {
    expect(component.recipeImageUrl()).toBe('jpg');
  });

  it('emits the recipe detail event', () => {
    const emitSpy = vi.spyOn(component.recipeDetail, 'emit');

    const event = {
      stopPropagation: vi.fn(),
    } as unknown as Event;

    component.toRecipeDetail(event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(recipeMock);
  });

  it('emits the similar recipes event', () => {
    const emitSpy = vi.spyOn(component.similarRecipes, 'emit');

    const event = {
      stopPropagation: vi.fn(),
    } as unknown as Event;

    component.toSimilarRecipes(event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(recipeMock);
  });

  it('emits the favorite toggle event', () => {
    const emitSpy = vi.spyOn(component.toggleFavorite, 'emit');

    const event = {
      stopPropagation: vi.fn(),
    } as unknown as Event;

    component.toggleFavoriteState(event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith(recipeMock);
  });
  it('keeps card navigation and favorite actions as separate keyboard controls', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('button.recipe-open')?.getAttribute('aria-label')).toContain(recipeMock.title);
    expect(element.querySelector('button.recipe-open ion-button')).toBeNull();
    expect(element.querySelectorAll('.recipe-card-actions ion-button')).toHaveLength(2);
  });

  it('F-03: action names start with the visible text and keep the recipe title', () => {
    const buttons = fixture.nativeElement.querySelectorAll('.recipe-card-actions ion-button') as NodeListOf<HTMLElement>;

    buttons.forEach((button) => {
      // Ionic mueve los atributos aria del host al <button> nativo de su shadow DOM.
      const native = button.shadowRoot?.querySelector('button') ?? button;
      const label = native.getAttribute('aria-label');
      const visible = button.textContent?.trim() ?? '';
      expect(visible).not.toBe('');
      expect(label?.startsWith(visible)).toBe(true);
      expect(label).toContain(recipeMock.title);
    });
  });

  it('F-21: only the priority card loads eagerly with high fetch priority', () => {
    const img = () => fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img().getAttribute('loading')).toBe('lazy');
    expect(img().getAttribute('fetchpriority')).toBeNull();

    fixture.componentRef.setInput('priority', true);
    fixture.detectChanges();

    expect(img().getAttribute('loading')).toBe('eager');
    expect(img().getAttribute('fetchpriority')).toBe('high');
  });
  it('F-12: heart is outline when unsaved and filled when saved, always in the accent color', () => {
    const button = () => fixture.nativeElement.querySelector('.recipe-card-actions ion-button') as HTMLIonButtonElement;
    const icon = () => (button().querySelector('ion-icon') as HTMLIonIconElement).name;
    expect(icon()).toBe('heart-outline');
    expect(button().color).toBe('tertiary');

    favoritesServiceMock.isFavorite.mockReturnValue(true);
    fixture.componentRef.setInput('recipe', { ...recipeMock });
    fixture.detectChanges();

    expect(icon()).toBe('heart');
    expect(button().color).toBe('tertiary');
  });
});
