import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-shopping-recipe-card-skeleton',
  templateUrl: './shopping-recipe-card-skeleton.component.html',
  styleUrls: ['./shopping-recipe-card-skeleton.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingRecipeCardSkeletonComponent {}
