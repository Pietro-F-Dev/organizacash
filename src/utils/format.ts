/**
 * Number / currency formatting utilities.
 * All amounts are in BRL.
 */

const NBSP = '\u00A0';

export function formatBRL(value: number): string {
  const abs = Math.abs(value);
  const s = abs.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? '-' : ''}R$${NBSP}${s}`;
}

export function formatBRLShort(value: number): string {
  if (Math.abs(value) >= 1000) {
    return `R$${NBSP}${(value / 1000).toLocaleString('pt-BR', {
      maximumFractionDigits: 1,
    })}k`;
  }
  return formatBRL(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatNumberCompact(n: number): string {
  if (Math.abs(n) >= 1000) return Math.round(n / 1000) + 'k';
  return Math.round(n).toString();
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
