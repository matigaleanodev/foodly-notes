import { Component, ChangeDetectionStrategy } from '@angular/core';
import { IonCard, IonSkeletonText } from '@ionic/angular';

@Component({
  selector: 'app-recipe-card-skeleton',
  standalone: true,
  imports: [IonSkeletonText, IonCard],
  templateUrl: './recipe-card-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./recipe-card-skeleton.component.scss'],
})
export class RecipeCardSkeletonComponent {}
