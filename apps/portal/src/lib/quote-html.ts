import { isQuoteExpired } from '@portal/api';

import type { useI18n } from './i18n';
import type { Quote } from './patient-data';

type I18n = ReturnType<typeof useI18n>;

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Documento HTML imprimible de la cotización (para PDF). Todo el texto va escapado. */
export function quoteHtml(quote: Quote, { t, locale, formatDate, formatMoney }: I18n): string {
  const money = (n: number) => esc(formatMoney(n, quote.currency));
  const status = isQuoteExpired(quote) ? t.quotes.expired : t.quotes.status[quote.status];
  const rows = quote.quote_items
    .map(
      (i) => `<tr>
        <td>${esc(i.description)}${i.tooth ? `<br><small>${esc(t.quotes.tooth(i.tooth))}</small>` : ''}</td>
        <td class="n">${esc(t.quotes.qty(i.quantity, formatMoney(i.unit_price, quote.currency)))}</td>
        <td class="n">${money(i.amount)}</td>
      </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="${locale}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.quotes.detail)}</title>
<style>
  @page { margin: 20mm; }
  body { font-family: -apple-system, system-ui, sans-serif; color: #1C1C1E; font-size: 12pt; }
  h1 { font-size: 20pt; margin: 0 0 8px; }
  p { margin: 2px 0; color: #4B5563; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { text-align: left; padding: 8px 4px; border-bottom: 1px solid #D1D5DB; vertical-align: top; }
  th { font-size: 10pt; color: #6B7280; }
  .n { text-align: right; white-space: nowrap; }
  small { color: #6B7280; }
  tfoot td { border: none; padding: 4px; }
  tfoot tr:last-child td { font-weight: 700; font-size: 14pt; }
</style></head>
<body>
  <h1>${esc(t.quotes.detail)}</h1>
  <p>${esc(t.quotes.createdOn(formatDate(quote.created_at)))}</p>
  ${quote.valid_until ? `<p>${esc(t.quotes.validUntil(formatDate(quote.valid_until)))}</p>` : ''}
  <p>${esc(status)}</p>
  <table>
    <thead><tr><th>${esc(t.quotes.description)}</th><th></th><th class="n">${esc(t.quotes.amount)}</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr><td></td><td class="n">${esc(t.quotes.subtotal)}</td><td class="n">${money(quote.subtotal)}</td></tr>
      ${quote.discount > 0 ? `<tr><td></td><td class="n">${esc(t.quotes.discount)}</td><td class="n">−${money(quote.discount)}</td></tr>` : ''}
      <tr><td></td><td class="n">${esc(t.quotes.total)}</td><td class="n">${money(quote.total)}</td></tr>
    </tfoot>
  </table>
</body></html>`;
}
