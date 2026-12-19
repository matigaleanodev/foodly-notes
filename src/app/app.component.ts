import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@shared/translate/translate-pipe';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { IonApp, IonRouterOutlet, IonMenuButton } from '@ionic/angular';
import { MenuComponent } from '@shared/components/menu/menu.component';

type IonicWindow = Window & { Ionic?: { config?: { set(key: string, value: unknown): void } } };

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonApp, IonRouterOutlet, IonMenuButton, MenuComponent, RouterLink, RouterLinkActive, TranslatePipe],
})
export class AppComponent {
  constructor() {
    // Ionic anima con Web Animations, que prefers-reduced-motion de CSS no alcanza. El servicio Config
    // de @ionic/angular no expone `set`; se usa window.Ionic.config (objeto que Ionic crea al iniciar,
    // probado con @ionic/angular 9.0.x). `?.` evita fallar si una versión futura lo cambia; en ese caso
    // el movimiento reducido vuelve a no alcanzar a Ionic y lo detecta la verificación de F-07.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => (window as IonicWindow).Ionic?.config?.set('animated', !reduce.matches);
    sync();
    reduce.addEventListener('change', sync);
  }

  /** En mobile la barra de tabs es la última parada: el enlace de salto lleva el foco hasta ella. */
  skipToTabs(event: Event) {
    event.preventDefault();
    const tab = document.querySelector<HTMLElement>('ion-tab-button.tab-selected') ?? document.querySelector<HTMLElement>('ion-tab-button');
    // El host de ion-tab-button no es enfocable: el foco va al enlace de su shadow DOM.
    (tab?.shadowRoot?.querySelector<HTMLElement>('a, button') ?? tab)?.focus();
  }
}
