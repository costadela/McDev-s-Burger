import { Resend } from "resend";
import type { EmailContent } from "../emails/layout.ts";

export async function sendEmail(to: string, content: EmailContent) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("RESEND_API_KEY ou EMAIL_FROM não definidas no .env");
  }

  // Criado aqui dentro (e não no topo do arquivo) para garantir que o .env já foi carregado
  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from,
    to,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });

  if (error) {
    throw new Error(`Falha ao enviar e-mail: ${error.message}`);
  }
}