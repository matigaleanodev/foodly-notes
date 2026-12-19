import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IonRouterOutlet, NavController } from '@ionic/angular';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HistoryBackDirective } from './history-back.directive';

@Component({
  selector: 'app-host',
  imports: [HistoryBackDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ion-back-button appHistoryBack></ion-back-button>',
})
class HostComponent {}

describe('HistoryBackDirective (F-08)', () => {
  const nav = { back: vi.fn() };
  const outlet = { canGoBack: vi.fn() };

  const click = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const button: HTMLElement = fixture.nativeElement.querySelector('ion-back-button');
    const next = vi.fn();
    button.addEventListener('click', next); // hace de manejador de Ionic
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    button.dispatchEvent(event);
    return { event, next };
  };

  beforeEach(() => {
    nav.back.mockReset();
    outlet.canGoBack.mockReset();
    TestBed.configureTestingModule({
      providers: [
        { provide: NavController, useValue: nav },
        { provide: IonRouterOutlet, useValue: outlet },
      ],
    });
  });

  it('goes back through the real history when the stack has a previous view', () => {
    outlet.canGoBack.mockReturnValue(true);

    const { event, next } = click();

    expect(nav.back).toHaveBeenCalledOnce();
    expect(event.defaultPrevented).toBe(true);
    expect(next).not.toHaveBeenCalled();
  });

  it('leaves Ionic with its defaultHref when there is no previous view', () => {
    outlet.canGoBack.mockReturnValue(false);

    const { next } = click();

    expect(nav.back).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledOnce();
  });
});
