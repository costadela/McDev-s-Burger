// Layout ÚNICO de todos os e-mails do McDev's Burger.

const LOGO_URL = "https://burger.vitorcostadela.com/logo.png";
const BRAND_COLOR = "#ffa41b";
const FOOTER = "McDev's Burger · Este é um e-mail automático, não é preciso responder.";

export type EmailContent = { subject: string; html: string; text: string };

type EmailOptions = {
  preview: string; // Frase que aparece ao lado do assunto na caixa de entrada
  title: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  notes?: string[]; // Avisos menores, em cinza
};

// Troca caracteres especiais por versões seguras para HTML.
export function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Monta as DUAS versões (HTML e texto puro) a partir do mesmo conteúdo
export function renderEmail({ preview, title, paragraphs, button, notes = [] }: EmailOptions) {
  const paragraphsHtml = paragraphs
    .map((p) => `<p style="margin:0 0 16px 0; font-size:16px; line-height:24px; color:#3f3f46;">${escapeHtml(p)}</p>`)
    .join("");

  const buttonHtml = button
    ? `<tr><td align="center" style="padding:8px 32px 24px 32px;">
         <a href="${escapeHtml(button.url)}" style="display:inline-block; background-color:${BRAND_COLOR}; color:#000000; font-size:16px; font-weight:bold; text-decoration:none; padding:14px 32px; border-radius:8px;">${escapeHtml(button.label)}</a>
       </td></tr>`
    : "";

  const notesHtml = notes.length
    ? `<tr><td style="padding:0 32px 24px 32px; font-size:14px; line-height:20px; color:#71717a;">
         ${notes.map((n) => `<p style="margin:0 0 8px 0;">${escapeHtml(n)}</p>`).join("")}
       </td></tr>`
    : "";

  // Link reserva, para quando o botão não funcionar
  const fallbackHtml = button
    ? `<tr><td style="padding:16px 32px 32px 32px; border-top:1px solid #e4e4e7; font-size:12px; line-height:18px; color:#a1a1aa;">
         O botão não funcionou? Copie e cole este endereço no navegador:<br />
         <a href="${escapeHtml(button.url)}" style="color:#71717a; word-break:break-all;">${escapeHtml(button.url)}</a>
       </td></tr>`
    : "";

  // E-mail ainda vive nos anos 2000: tabelas e estilo inline funcionam em todos os leitores (inclusive o Outlook)
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0; padding:0; background-color:#f4f4f5;">
    <div style="display:none; max-height:0; overflow:hidden;">${escapeHtml(preview)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5; padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px; background-color:#ffffff; border-radius:12px; overflow:hidden; font-family:Arial, Helvetica, sans-serif;">
          <tr><td align="center" style="background-color:#000000; padding:24px;">
            <img src="${LOGO_URL}" alt="McDev's Burger" width="120" style="display:block; border:0;" />
          </td></tr>
          <tr><td style="padding:32px 32px 8px 32px; color:#18181b;">
            <h1 style="margin:0 0 16px 0; font-size:22px;">${escapeHtml(title)}</h1>
            ${paragraphsHtml}
          </td></tr>
          ${buttonHtml}
          ${notesHtml}
          ${fallbackHtml}
        </table>
        <p style="margin:16px 0 0 0; font-family:Arial, Helvetica, sans-serif; font-size:12px; color:#a1a1aa;">${FOOTER}</p>
      </td></tr>
    </table>
  </body>
</html>`;

  // Versão em texto puro: o MESMO conteúdo, sem formatação
  const text = [
    title,
    "",
    ...paragraphs.flatMap((p) => [p, ""]),
    ...(button ? [`${button.label}: ${button.url}`, ""] : []),
    ...notes,
    "",
    FOOTER,
  ].join("\n");

  return { html, text };
}