import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonHeader,
  IonMenuToggle,
  IonRouterLink,
  IonContent,
  IonMenu,
  IonIcon,
  IonItem,
  IonLabel,
  IonListHeader,
  IonNote,
  IonList,
  ActionSheetController,
  MenuController,
} from '@ionic/angular';
import { ThemeService } from '@shared/services/theme/theme.service';
import { Language } from '@shared/translate/language.model';
import { TranslatePipe } from '@shared/translate/translate-pipe';
import { TranslateService } from '@shared/translate/translate.service';
import { addIcons } from 'ionicons';
import {
  cartOutline,
  heartOutline,
  homeOutline,
  informationCircleOutline,
  languageOutline,
  moonOutline,
  phonePortraitOutline,
  sunnyOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-menu',
  imports: [
    IonList,
    IonMenuToggle,
    IonRouterLink,
    RouterLink,
    RouterLinkActive,
    IonNote,
    IonListHeader,
    IonLabel,
    IonItem,
    IonIcon,
    IonContent,
    IonHeader,
    IonMenu,
    TranslatePipe,
  ],
  templateUrl: './menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./menu.component.scss'],
  host: {
    '(document:keydown.escape)': 'closeOnEscape()',
    '(document:focusin)': 'lastFocus = $event.composedPath()[0]',
  },
})
export class MenuComponent {
  private readonly translate = inject(TranslateService);
  private readonly theme = inject(ThemeService);
  private readonly actionSheetCtrl = inject(ActionSheetController);
  private readonly menuCtrl = inject(MenuController);
  private readonly doc = inject(DOCUMENT);
  private trigger: HTMLElement | null = null;
  protected lastFocus: EventTarget | undefined;

  readonly currentLang = computed(() =>
    this.translate.currentLang() === Language.ES ? 'ES' : 'EN',
  );

  readonly currentTheme = computed(() => {
    const theme = this.theme.currentTheme();
    if (theme === 'dark') return this.translate.translate('xOscuro');
    if (theme === 'light') return this.translate.translate('xClaro');
    return this.translate.translate('xSistema');
  });

  constructor() {
    addIcons({
      'foodly-notes': 'assets/icons/foodly_notes_icon.svg',
      heartOutline,
      homeOutline,
      informationCircleOutline,
      cartOutline,
      moonOutline,
      sunnyOutline,
      phonePortraitOutline,
      languageOutline,
    });
  }

  // El menú es modal: Ionic solo oculta el outlet con aria-hidden, así que el fondo
  // (outlet y barra de escritorio) se vuelve inert para que el foco no escape.
  private backgroundElements() {
    return this.doc.querySelectorAll<HTMLElement>('#main-content, .desktop-nav, .skip-link');
  }

  onWillOpen() {
    // Ionic ya quitó el foco al botón cuando llega ionWillOpen: se usa el último elemento enfocado
    // (el más profundo, porque los botones de Ionic enfocan un elemento de su shadow DOM).
    this.trigger = this.lastFocus instanceof HTMLElement ? this.lastFocus : null;
    this.backgroundElements().forEach((el) => (el.inert = true));
  }

  onDidClose() {
    this.backgroundElements().forEach((el) => (el.inert = false));
    const trigger = this.trigger;
    this.trigger = null;
    // Si el cierre navegó a otra página el disparador queda oculto y no se enfoca.
    if (trigger?.isConnected && trigger.checkVisibility()) trigger.focus({ preventScroll: true });
  }

  async closeOnEscape() {
    if (await this.menuCtrl.isOpen()) await this.menuCtrl.close();
  }

  async openLanguageSelector() {
    const sheet = await this.actionSheetCtrl.create({
      header: this.translate.translate('xIdioma'),
      cssClass: 'foodly-settings-sheet',
      buttons: [
        {
          text: 'Español',
          htmlAttributes: { 'aria-pressed': String(this.translate.currentLang() === Language.ES) },
          handler: () => this.translate.setLanguage(Language.ES),
        },
        {
          text: 'English',
          htmlAttributes: { 'aria-pressed': String(this.translate.currentLang() === Language.EN) },
          handler: () => this.translate.setLanguage(Language.EN),
        },
        {
          text: this.translate.translate('xCancelar'),
          role: 'cancel',
        },
      ],
    });

    await sheet.present();
  }

  async openThemeSelector() {
    const sheet = await this.actionSheetCtrl.create({
      header: this.translate.translate('xTema'),
      cssClass: 'foodly-settings-sheet',
      buttons: [
        {
          text: this.translate.translate('xClaro'),
          htmlAttributes: { 'aria-pressed': String(this.theme.currentTheme() === 'light') },
          icon: sunnyOutline,
          handler: () => this.theme.setTheme('light'),
        },
        {
          text: this.translate.translate('xOscuro'),
          htmlAttributes: { 'aria-pressed': String(this.theme.currentTheme() === 'dark') },
          icon: moonOutline,
          handler: () => this.theme.setTheme('dark'),
        },
        {
          text: this.translate.translate('xSistema'),
          htmlAttributes: { 'aria-pressed': String(this.theme.currentTheme() === 'system') },
          icon: phonePortraitOutline,
          handler: () => this.theme.setTheme('system'),
        },
        {
          text: this.translate.translate('xCancelar'),
          role: 'cancel',
        },
      ],
    });

    await sheet.present();
  }
}
