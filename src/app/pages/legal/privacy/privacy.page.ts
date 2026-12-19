import { Component, viewChild, ChangeDetectionStrategy } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonBackButton,
  IonButtons,
} from '@ionic/angular';
import { TranslatePipe } from '@shared/translate/translate-pipe';

import { HistoryBackDirective } from '@shared/directives/history-back.directive';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.page.html',
  styleUrls: ['./privacy.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    HistoryBackDirective,
    IonButtons,
    IonBackButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    TranslatePipe,
  ],
})
export class PrivacyPage {
  private readonly content = viewChild.required(IonContent);

  async ionViewDidEnter() {
    (await this.content().getScrollElement()).tabIndex = 0;
  }
}
