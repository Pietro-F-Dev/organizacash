/** Bank statement CSV parsing. */

const FORMULA_RE = /^[=+\-@|]/;
// Signed amounts (-119,90 or -R$ 1.234,56) also start with +/- but are not formulas.
const SIGNED_AMOUNT_RE = /^[+-]\s*(R\$\s*)?\d[\d.,]*$/;

/** Splits one line, keeping separators that are inside double quotes. */
function splitLine(line: string, sep: string): string[] {
  const cells = [''];
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    if (ch === sep && !quoted) cells.push('');
    else cells[cells.length - 1] += ch;
  }
  // An unclosed quote is just text, not a quoted cell.
  return quoted ? line.split(sep) : cells;
}

export function parseCsv(text: string): string[][] {
  const firstLine = text.split(/\r?\n/).find((l) => l.trim()) ?? '';
  const sep = firstLine.includes(';') ? ';' : ',';
  return text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) =>
      splitLine(l, sep).map((c) => {
        const val = c.trim().replace(/^"|"$/g, '');
        return FORMULA_RE.test(val) && !SIGNED_AMOUNT_RE.test(val) ? `'${val}` : val;
      }),
    );
}

const MAX_AMOUNT = 1_000_000_000;

export function parseAmount(raw: string): number | null {
  const text = raw.replace(/R\$/g, '').replace(/\s/g, '');
  // 2500.00 uses a decimal point; 1.234 and 1.234,56 use it for thousands.
  const decimalPoint = /^[+-]?\d+\.\d{1,2}$/.test(text);
  const cleaned = decimalPoint ? text : text.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(cleaned);
  if (!isFinite(n) || Math.abs(n) > MAX_AMOUNT) return null;
  return isNaN(n) ? null : n;
}

const MIN_YEAR = 2000;
const MAX_YEAR = new Date().getFullYear() + 1;

export function parseDate(raw: string): string | null {
  // DD/MM/YYYY
  const m1 = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m1) {
    const y = parseInt(m1[3], 10);
    if (y < MIN_YEAR || y > MAX_YEAR) return null;
    return `${m1[3]}-${m1[2].padStart(2, '0')}-${m1[1].padStart(2, '0')}`;
  }
  // YYYY-MM-DD
  const m2 = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m2) {
    const y = parseInt(m2[1], 10);
    if (y < MIN_YEAR || y > MAX_YEAR) return null;
    return raw;
  }
  return null;
}
