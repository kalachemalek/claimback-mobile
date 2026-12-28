export interface CsvSubscription {
  name: string;
  monthlyCad: number;
  /** ISO date YYYY-MM-DD */
  nextRenewal: string;
}

export interface CsvParseResult {
  rows: CsvSubscription[];
  /** Non-empty lines that could not be read or are past the row limit.
   * Duplicates are not counted: the import screen says they are skipped. */
  unread: number;
}

/** Split one CSV line, honouring "quoted, fields" and "" escapes. */
function splitLine(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        field += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === delimiter && !quoted) {
      fields.push(field.trim());
      field = '';
    } else {
      field += char;
    }
  }
  fields.push(field.trim());
  return fields;
}

/**
 * Read a CAD amount written the English or French way: "12.99", "12,99 $",
 * "$1,299.00", "1 299,00". A lone comma followed by exactly three digits
 * separates thousands. NaN when the text is not clearly an amount.
 */
export function parseCsvAmount(raw: string): number {
  const text = raw.replace(/\s|\$|CAD/gi, '');
  if (/^\d+([.,]\d{1,2})?$/.test(text)) return Number(text.replace(',', '.'));
  if (/^[1-9]\d{0,2}(,\d{3})+(\.\d{1,2})?$/.test(text)) {
    return Number(text.replace(/,/g, ''));
  }
  if (/^[1-9]\d{0,2}(\.\d{3})+,\d{1,2}$/.test(text)) {
    return Number(text.replace(/\./g, '').replace(',', '.'));
  }
  return NaN;
}

function isIsoDate(text: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function parseLine(line: string): CsvSubscription | null {
  // Spreadsheets set to French export with semicolons.
  const delimiter = splitLine(line, ';').length >= 3 ? ';' : ',';
  const fields = splitLine(line, delimiter);
  const dateIndex = fields.findIndex((f, i) => i >= 2 && isIsoDate(f));
  if (dateIndex === -1) return null;
  // An unquoted "12,99" was split in two by the comma: put it back together.
  const amount = parseCsvAmount(fields.slice(1, dateIndex).join(','));
  if (!fields[0] || !(amount > 0)) return null;
  return {
    name: fields[0],
    monthlyCad: amount,
    nextRenewal: fields[dateIndex],
  };
}

/** Parse pasted lines of name,monthly CAD,next renewal (YYYY-MM-DD). */
export function parseSubscriptionCsv(
  text: string,
  maxRows: number,
): CsvParseResult {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split('\n')
    .filter((line) => line.trim());
  const seen = new Set<string>();
  const rows: CsvSubscription[] = [];
  let unread = Math.max(0, lines.length - maxRows);
  for (const line of lines.slice(0, maxRows)) {
    const row = parseLine(line);
    if (!row) {
      unread += 1;
      continue;
    }
    const key = `${row.name.toLowerCase()}|${row.monthlyCad}|${row.nextRenewal}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(row);
  }
  return { rows, unread };
}
