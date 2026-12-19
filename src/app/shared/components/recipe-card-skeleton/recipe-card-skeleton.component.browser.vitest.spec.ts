import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RecipeCardSkeletonComponent } from './recipe-card-skeleton.component';

describe('RecipeCardSkeletonComponent (F-11)', () => {
  it('uses neutral blocks only, without buttons or controls', () => {
    const fixture = TestBed.createComponent(RecipeCardSkeletonComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('ion-button, button, a, [tabindex]')).toBeNull();
    expect(host.querySelectorAll('ion-skeleton-text').length).toBeGreaterThanOrEqual(5);
    expect(host.querySelector('ion-card')?.getAttribute('aria-hidden')).toBe('true');
  });
});
