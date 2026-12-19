import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { TranslatePipe } from '@shared/translate/translate-pipe';
import { addIcons } from 'ionicons';
import { heart, heartOutline, repeatOutline } from 'ionicons/icons';

@Component({
  selector: 'app-recipe-meta',
  imports: [IonButton, IonIcon, TranslatePipe],
  templateUrl: './recipe-meta.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./recipe-meta.component.scss'],
})
export class RecipeMetaComponent {
  readonly isFavorite = input.required<boolean>();

  readonly toggleFavorite = output<void>();
  readonly viewSimilar = output<void>();

  constructor() {
    addIcons({ heart, heartOutline, repeatOutline });
  }
}
