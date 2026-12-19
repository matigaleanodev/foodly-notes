import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { TranslatePipe } from '@shared/translate/translate-pipe';
import { addIcons } from 'ionicons';
import {
  heart,
  heartOutline,
  leafOutline,
  repeatOutline,
  restaurantOutline,
  timeOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-recipe-meta',
  imports: [IonButton, IonIcon, TranslatePipe],
  templateUrl: './recipe-meta.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./recipe-meta.component.scss'],
})
export class RecipeMetaComponent {
  readonly readyInMinutes = input.required<number>();
  readonly servings = input.required<number>();
  readonly isFavorite = input.required<boolean>();
  readonly vegan = input<boolean>(false);
  readonly vegetarian = input<boolean>(false);
  readonly glutenFree = input<boolean>(false);
  readonly dairyFree = input<boolean>(false);

  readonly toggleFavorite = output<void>();
  readonly viewSimilar = output<void>();

  constructor() {
    addIcons({
      repeatOutline,
      heart,
      heartOutline,
      leafOutline,
      restaurantOutline,
      timeOutline,
      salad: 'assets/diet/salad.svg',
      glutten: 'assets/diet/wheat-off.svg',
      dairy: 'assets/diet/milk-off.svg',
    });
  }
}
