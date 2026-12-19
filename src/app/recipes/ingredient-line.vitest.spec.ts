import { describe, expect, it } from 'vitest';
import { Language } from '@shared/translate/language.model';
import { formatIngredientLine } from './ingredient-line';

describe('formatIngredientLine', () => {
  it.each([
    [0.33333334, 'cup', '⅓ taza'],
    [0.5, 'teaspoon', '½ cucharadita'],
    [0.125, 'teaspoon', '⅛ cucharadita'],
    [1.5, 'cups', '1½ tazas'],
    [2, 'tbsp', '2 cucharadas'],
    [1, 'ounces', '1 onza'],
    [1.0000001, 'cups', '1 taza'],
    [1.2376, 'unknown scoop', '1,238 unknown scoop'],
    [0.0001, 'g', '0,0001 g'],
  ])('formats %s %s for shopping in Spanish', (amount, unit, display) => {
    expect(formatIngredientLine({ name: 'ingrediente', amount, unit, original: '' }, Language.ES, 'shopping'))
      .toBe('ingrediente (' + display + ')');
  });

  it('inflects known English units for the currently selected language', () => {
    const ingredient = { name: 'cream', amount: 2, unit: 'taza', original: '' };
    expect(formatIngredientLine(ingredient, Language.EN, 'shopping')).toBe('cream (2 cups)');
  });

  it('normalizes the detail prefix while preserving culinary notes', () => {
    const ingredient = {
      name: 'azúcar',
      amount: 0.33333334,
      unit: 'cup',
      original: '1/3 de taza de azúcar vainilla (puede sustituir el azúcar natural)',
    };
    expect(formatIngredientLine(ingredient, Language.ES, 'detail'))
      .toBe('⅓ taza de azúcar vainilla (puede sustituir el azúcar natural)');
  });

  it('normalizes decimal amounts and mixed fractions in recipe detail', () => {
    expect(formatIngredientLine({
      name: 'canela', amount: 0.5, unit: 'teaspoon', original: '0.5 teaspoon de canela',
    }, Language.ES, 'detail')).toBe('½ cucharadita de canela');
    expect(formatIngredientLine({
      name: 'cream', amount: 1.5, unit: 'cups', original: '1 1/2 cups cold cream',
    }, Language.EN, 'detail')).toBe('1½ cups cold cream');
  });

  it('preserves ranges, package instructions and unquantified detail text', () => {
    const ingredient = { name: 'tomates', amount: 1, unit: '', original: '1–2 tomates, según el tamaño' };
    expect(formatIngredientLine(ingredient, Language.ES, 'detail')).toBe(ingredient.original);
    const packageIngredient = { ...ingredient, unit: 'can', original: '1 (400 g) lata de tomates' };
    expect(formatIngredientLine(packageIngredient, Language.ES, 'detail')).toBe(packageIngredient.original);
    const unquantified = { ...ingredient, amount: 0, original: 'tomates, a gusto' };
    expect(formatIngredientLine(unquantified, Language.ES, 'detail')).toBe(unquantified.original);
  });

  it('has a readable fallback for an absent original or an invalid amount', () => {
    expect(formatIngredientLine({ name: 'huevo', amount: 1, unit: '', original: '' }, Language.ES, 'detail'))
      .toBe('1 huevo');
    expect(formatIngredientLine({ name: 'salt', amount: NaN, unit: 'g', original: '' }, Language.EN, 'shopping'))
      .toBe('salt');
  });
});
