/** Kullanıcıdan gelen değerlerin (ad, bağlantı) HTML'e güvenle yazılması için. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface MailLayoutInput {
  /** `<html lang>` için — mail istemcilerinde okuma/heceleme dilini belirler. */
  lang: string;
  /** Düz metin paragraflar (escape edilir). */
  paragraphs: string[];
  /** İsteğe bağlı birincil eylem butonu. */
  action?: { label: string; url: string; hint: string };
  /** Eylemden sonraki paragraflar (escape edilir). */
  after?: string[];
  footer: string;
}

/**
 * Tüm transactional mailler için sade, tablo tabanlı HTML iskeleti. Mail istemcileri CSS
 * değişkeni/harici stil desteklemediği için stiller satır içidir; paneldeki tema token'ları
 * burada kullanılamaz.
 */
export function renderMailHtml(input: MailLayoutInput): string {
  const paragraph = (text: string) =>
    `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#1f2937">${escapeHtml(text)}</p>`;

  const action = input.action
    ? `<p style="margin:24px 0"><a href="${escapeHtml(input.action.url)}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#166534;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none">${escapeHtml(input.action.label)}</a></p>` +
      `<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:#6b7280">${escapeHtml(input.action.hint)}<br><a href="${escapeHtml(input.action.url)}" style="color:#166534;word-break:break-all">${escapeHtml(input.action.url)}</a></p>`
    : '';

  return [
    `<!doctype html><html lang="${escapeHtml(input.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>`,
    '<body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;padding:32px">',
    '<tr><td>',
    '<p style="margin:0 0 24px;font-size:18px;font-weight:700;color:#166534">AnimaIOT</p>',
    input.paragraphs.map(paragraph).join(''),
    action,
    (input.after ?? []).map(paragraph).join(''),
    `<p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#9ca3af">${escapeHtml(input.footer)}</p>`,
    '</td></tr></table>',
    '</td></tr></table>',
    '</body></html>',
  ].join('');
}

/** Aynı içeriğin düz metin karşılığı (HTML göstermeyen istemciler ve spam skorları için). */
export function renderMailText(input: MailLayoutInput): string {
  const blocks = [...input.paragraphs];
  if (input.action) blocks.push(`${input.action.label}: ${input.action.url}`);
  blocks.push(...(input.after ?? []), '--', input.footer);
  return blocks.join('\n\n');
}
