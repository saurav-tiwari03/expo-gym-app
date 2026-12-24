/**
 * Reads what was typed on a number pad. Accepts "62,5" as well as "62.5", since the iOS keypad
 * follows the phone's region. Returns `whenEmpty` for a blank field and NaN for anything invalid.
 */
export function parseNumber(text: string, whenEmpty = NaN) {
  const trimmed = text.trim();
  return trimmed === '' ? whenEmpty : Number(trimmed.replace(',', '.'));
}

/** Rounds to `digits` decimals, without trailing zeros. */
export function round(value: number, digits = 0) {
  return Number(value.toFixed(digits));
}

/** "1 set", "3 sets" */
export function count(amount: number, noun: string) {
  return `${amount} ${noun}${amount === 1 ? '' : 's'}`;
}
