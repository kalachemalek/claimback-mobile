/**
 * Read a CAD amount written the English or French way: "12.99", "12,99 $",
 * "$1,299.00", "1 299,00". A comma followed by exactly three digits separates
 * thousands ("520,000"), except after a lone zero ("0,125"). Blank is 0, as in
 * parseNumberInput; NaN when the text is not clearly an amount.
 * Not for rates, shares or years, where "5,125" is a decimal.
 */
export function parseCadInput(raw: string): number {
  const text = raw.replace(/\s|\$|CAD/gi, '');
  if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(text)) {
    return Number(text.replace(/,/g, ''));
  }
  if (/^[1-9]\d{0,2}(\.\d{3})+,\d{1,2}$/.test(text)) {
    return Number(text.replace(/\./g, '').replace(',', '.'));
  }
  if (/^(\d+([.,]\d*)?|[.,]\d+)?$/.test(text)) {
    return Number(text.replace(',', '.'));
  }
  return NaN;
}

/**
 * Same, for a price per share, which often has three decimals. "32,125" could
 * be $32.125 or $32,125, so it is NaN and the form asks again.
 */
export function parseSharePriceInput(raw: string): number {
  const text = raw.replace(/\s|\$|CAD/gi, '');
  return /^[1-9]\d{0,2},\d{3}$/.test(text) ? NaN : parseCadInput(text);
}
