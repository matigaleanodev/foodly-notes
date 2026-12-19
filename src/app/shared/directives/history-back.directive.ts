import { Directive, ElementRef, inject } from '@angular/core';
import { IonRouterOutlet, NavController } from '@ionic/angular';

/**
 * ion-back-button navega a la URL anterior con router.navigateByUrl y agrega una entrada
 * al historial, así que el botón «atrás» del navegador volvía a la pantalla que se acababa de dejar.
 * Con una vista anterior en la pila se usa el historial real (history.back); sin ella
 * (acceso directo, recarga) queda el defaultHref de Ionic.
 */
@Directive({ selector: 'ion-back-button[appHistoryBack]' })
export class HistoryBackDirective {
  private readonly _outlet = inject(IonRouterOutlet, { optional: true });
  private readonly _nav = inject(NavController);

  constructor() {
    // Captura en el propio elemento: corre antes del manejador de clic de IonBackButton.
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.addEventListener(
      'click',
      (event) => {
        if (!this._outlet?.canGoBack()) return;
        event.stopImmediatePropagation();
        event.preventDefault();
        this._nav.back();
      },
      true,
    );
  }
}
