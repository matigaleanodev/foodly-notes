import { Pipe, PipeTransform } from '@angular/core';
import { Language } from '@shared/translate/language.model';
import type { RecipeIngredient } from './models/recipe-ingredient.model';

type IngredientLine = Pick<RecipeIngredient, 'name' | 'amount' | 'unit' | 'original'>;
type Presentation = 'detail' | 'shopping';
type UnitForms = readonly [singular: string, plural: string];
type Unit = Readonly<Record<Language, UnitForms>>;

const units = new Map<string, Unit>();

function addUnit(en: UnitForms, es: UnitForms, aliases: readonly string[] = []): void {
  const forms = { [Language.EN]: en, [Language.ES]: es };
  for (const alias of [...en, ...es, ...aliases]) units.set(alias, forms);
}

addUnit(['cup', 'cups'], ['taza', 'tazas']);
addUnit(['teaspoon', 'teaspoons'], ['cucharadita', 'cucharaditas'], ['tsp', 'tsps', 'cdta', 'cdtas']);
addUnit(['tablespoon', 'tablespoons'], ['cucharada', 'cucharadas'], ['tbsp', 'tbsps', 'cda', 'cdas']);
addUnit(['ounce', 'ounces'], ['onza', 'onzas'], ['oz']);
addUnit(['fluid ounce', 'fluid ounces'], ['onza líquida', 'onzas líquidas'], ['fl oz']);
addUnit(['pound', 'pounds'], ['libra', 'libras'], ['lb', 'lbs']);
addUnit(['pinch', 'pinches'], ['pizca', 'pizcas']);
addUnit(['clove', 'cloves'], ['diente', 'dientes']);
addUnit(['slice', 'slices'], ['rodaja', 'rodajas']);
addUnit(['bunch', 'bunches'], ['manojo', 'manojos']);
addUnit(['can', 'cans'], ['lata', 'latas']);
addUnit(['gallon', 'gallons'], ['galón', 'galones'], ['gal']);
addUnit(['liter', 'liters'], ['litro', 'litros'], ['l', 'litre', 'litres']);
addUnit(['ml', 'ml'], ['ml', 'ml'], ['milliliter', 'milliliters', 'millilitre', 'millilitres', 'mililitro', 'mililitros']);
addUnit(['g', 'g'], ['g', 'g'], ['gram', 'grams', 'gramo', 'gramos']);
addUnit(['kg', 'kg'], ['kg', 'kg'], ['kilogram', 'kilograms', 'kilogramo', 'kilogramos']);
addUnit(['mg', 'mg'], ['mg', 'mg'], ['milligram', 'milligrams', 'miligramo', 'miligramos']);

const unitPrefixes = [...units.keys()].sort((left, right) => right.length - left.length);
const fractions: readonly (readonly [number, string])[] = [
  [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'],
  [5 / 8, '⅝'], [2 / 3, '⅔'], [3 / 4, '¾'], [7 / 8, '⅞'],
];

const numbers: Readonly<Record<Language, Intl.NumberFormat>> = {
  [Language.EN]: new Intl.NumberFormat(Language.EN, { maximumFractionDigits: 3 }),
  [Language.ES]: new Intl.NumberFormat(Language.ES, { maximumFractionDigits: 3 }),
};

const tinyNumbers: Readonly<Record<Language, Intl.NumberFormat>> = {
  [Language.EN]: new Intl.NumberFormat(Language.EN, { maximumSignificantDigits: 3 }),
  [Language.ES]: new Intl.NumberFormat(Language.ES, { maximumSignificantDigits: 3 }),
};

function quantity(amount: number, lang: Language): { text: string; value: number } {
  const whole = Math.floor(amount);
  const fraction = fractions.find(([value]) => Math.abs(amount - whole - value) < 0.0025);
  if (fraction) {
    return { text: (whole ? numbers[lang].format(whole) : '') + fraction[1], value: whole + fraction[0] };
  }

  if (amount > 0 && amount < 0.001) return { text: tinyNumbers[lang].format(amount), value: amount };
  const value = Number(amount.toFixed(3));
  return { text: numbers[lang].format(value), value };
}

function unitKey(unit: string): string {
  return unit.trim().toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ');
}

function readAmount(prefix: string): number {
  const parts = prefix.split(/\s+/);
  return parts.reduce((total, part) => {
    if (!part.includes('/')) return total + Number(part.replace(',', '.'));
    const [numerator, denominator] = part.split('/').map(Number);
    return total + numerator / denominator;
  }, 0);
}

function detailLine(original: string, structuredAmount: number, unit: string, formatted: string): string {
  const prefix = original.match(/^(\d+(?:\s+\d+\/\d+|\/\d+|[.,]\d+)?|[.,]\d+)(?=\s|$)/);
  if (!prefix) return original;
  const amount = readAmount(prefix[0]);
  if (!Number.isFinite(amount) || Math.abs(amount - structuredAmount) >= 0.0025) return original;

  const rest = original.slice(prefix[0].length);
  if (!unit) {
    // An unstructured range or package instruction is meaningful recipe content.
    return /^\s*(?:[-–—/()]|to\b|or\b|a\b|o\b)/i.test(rest) ? original : formatted + rest;
  }

  const unitAndRemainder = rest.trimStart().replace(/^de\s+/i, '');
  const lowercase = unitAndRemainder.toLowerCase();
  const unitForms = units.get(unitKey(unit));
  const candidates = unitForms
    ? unitPrefixes.filter(alias => units.get(alias) === unitForms)
    : [unit.toLowerCase()];
  const prefixUnit = candidates.find(alias => {
    const next = unitAndRemainder.charAt(alias.length);
    return lowercase.startsWith(alias) && (!next || /[\s.,;:()]/.test(next));
  });
  if (!prefixUnit) return original;

  return formatted + unitAndRemainder.slice(prefixUnit.length);
}

export function formatIngredientLine(ingredient: IngredientLine, lang: Language, presentation: Presentation): string {
  const { amount } = ingredient;
  const name = ingredient.name?.trim() ?? '';
  const original = ingredient.original?.trim() ?? '';
  const unit = ingredient.unit?.trim() ?? '';

  if (!Number.isFinite(amount) || amount < 0) return presentation === 'detail' ? original || name : name || original;

  const { text, value } = quantity(amount, lang);
  const forms = units.get(unitKey(unit))?.[lang];
  const label = forms ? forms[value > 0 && value <= 1 ? 0 : 1] : unit;
  const formatted = label ? text + ' ' + label : text;

  if (presentation === 'shopping') return name ? name + ' (' + formatted + ')' : formatted;
  return original ? detailLine(original, amount, unit, formatted) : [formatted, name].filter(Boolean).join(' ');
}

@Pipe({ name: 'ingredientLine' })
export class IngredientLinePipe implements PipeTransform {
  transform(ingredient: IngredientLine, lang: Language, presentation: Presentation): string {
    return formatIngredientLine(ingredient, lang, presentation);
  }
}
