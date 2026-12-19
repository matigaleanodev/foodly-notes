import { Injectable } from '@angular/core';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

export type ResolvedTheme = 'light' | 'dark';

/**
 * Colores de las barras del sistema por tema, alineados con los tokens de `tokens.scss`:
 * status = extremo oscuro de `--fn-brand-band`; navigation = `--fn-surface` (tab bar).
 * La banda de marca es oscura en ambos temas, así que los iconos de la barra de estado son siempre claros.
 */
export const SYSTEM_BAR_COLORS: Record<ResolvedTheme, { status: string; navigation: string }> = {
  light: { status: '#46523a', navigation: '#fff8e9' },
  dark: { status: '#2b3322', navigation: '#252b20' },
};

@Injectable({ providedIn: 'root' })
export class SystemBarsService {
  /** Plugins nativos; punto de sustitución para pruebas (los proxies de Capacitor no admiten spyOn). */
  plugins = { statusBar: StatusBar, systemBars: SystemBars };

  /**
   * Sincroniza `theme-color` (web) y las barras del sistema (nativo) con el tema resuelto.
   * Con target SDK 36 Android fuerza edge-to-edge: el color de fondo lo pinta la web y
   * `setBackgroundColor` solo surte efecto en Android 14 o anterior.
   */
  async apply(theme: ResolvedTheme): Promise<void> {
    const colors = SYSTEM_BAR_COLORS[theme];

    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => (meta.content = colors.status));

    if (!Capacitor.isNativePlatform()) return;

    try {
      await this.plugins.statusBar.setStyle({ style: Style.Dark });
      if (Capacitor.getPlatform() === 'android') {
        await this.plugins.statusBar.setBackgroundColor({ color: colors.status });
        await this.plugins.systemBars.setStyle({
          bar: SystemBarType.NavigationBar,
          style: theme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
        });
      }
    } catch (error) {
      // Una barra no disponible no debe impedir el cambio de tema.
      console.warn('No se pudo actualizar las barras del sistema', error);
    }
  }
}
