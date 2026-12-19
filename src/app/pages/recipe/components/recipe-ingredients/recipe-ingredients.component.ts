import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { RecipeIngredient } from '@recipes/models/recipe-ingredient.model';
import { IngredientLinePipe } from '@recipes/ingredient-line';
import { TranslatePipe } from '@shared/translate/translate-pipe';
import { TranslateService } from '@shared/translate/translate.service';

@Component({
  selector: 'app-recipe-ingredients',
  imports: [TranslatePipe, IngredientLinePipe],
  templateUrl: './recipe-ingredients.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./recipe-ingredients.component.scss'],
})
export class RecipeIngredientsComponent {
  protected readonly language = inject(TranslateService).currentLang;
  readonly ingredients = input.required<RecipeIngredient[]>();
}
