import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { Capacitor, type SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { type StatusBar, Style } from '@capacitor/status-bar';

import { SYSTEM_BAR_COLORS, SystemBarsService } from './system-bars.service';

describe('SystemBarsService (Vitest)', () => {
  let service: SystemBarsService;
  let metas: HTMLMetaElement[];
  let statusSetStyle: Mock;
  let statusSetBackground: Mock;
  let barsSetStyle: Mock;

  beforeEach(() => {
    metas = ['(prefers-color-scheme: light)', '(prefers-color-scheme: dark)'].map((media) => {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.media = media;
      document.head.appendChild(meta);
      return meta;
    });
    service = TestBed.inject(SystemBarsService);
    statusSetStyle = vi.fn().mockResolvedValue(undefined);
    statusSetBackground = vi.fn().mockResolvedValue(undefined);
    barsSetStyle = vi.fn().mockResolvedValue(undefined);
    service.plugins = {
      statusBar: { setStyle: statusSetStyle, setBackgroundColor: statusSetBackground } as unknown as typeof StatusBar,
      systemBars: { setStyle: barsSetStyle } as unknown as typeof SystemBars,
    };
  });

  afterEach(() => {
    metas.forEach((meta) => meta.remove());
    vi.restoreAllMocks();
  });

  it('updates theme-color on web and does not call native plugins', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);

    await service.apply('dark');

    metas.forEach((meta) => expect(meta.content).toBe(SYSTEM_BAR_COLORS.dark.status));
    expect(statusSetStyle).not.toHaveBeenCalled();
  });

  it.each([
    ['light', 'Android 15', SystemBarsStyle.Light],
    ['dark', 'Android 15', SystemBarsStyle.Dark],
    ['light', 'Android 14', SystemBarsStyle.Dark],
    ['dark', 'Android 14', SystemBarsStyle.Dark],
  ] as const)('configures the Android bars for the %s theme on %s', async (theme, android, navStyle) => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(`Mozilla/5.0 (Linux; ${android}; Pixel)`);

    await service.apply(theme);

    expect(statusSetStyle).toHaveBeenCalledWith({ style: Style.Dark });
    expect(statusSetBackground).toHaveBeenCalledWith({ color: SYSTEM_BAR_COLORS[theme].status });
    expect(barsSetStyle).toHaveBeenCalledWith({ bar: SystemBarType.NavigationBar, style: navStyle });
    expect(barsSetStyle).toHaveBeenCalledWith({ bar: SystemBarType.StatusBar, style: SystemBarsStyle.Dark });
  });

  it('does not reject when a native plugin fails', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    statusSetStyle.mockRejectedValue(new Error('unavailable'));
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    await expect(service.apply('light')).resolves.toBeUndefined();
  });
});
