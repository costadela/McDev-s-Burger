import { renderEmail, type EmailContent } from "./layout.ts";

// E-mail com o link para criar uma nova senha
export function passwordResetEmail(name: string, link: string): EmailContent {
  const { html, text } = renderEmail({
    preview: "Use o botão para criar uma nova senha. O link vale por 30 minutos.",
    title: `Olá, ${name}!`,
    paragraphs: [
      "Recebemos um pedido para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova.",
    ],
    button: { label: "Criar nova senha", url: link },
    notes: [
      "⏱️ O link vale por 30 minutos e só pode ser usado uma vez.",
      "🔒 Não foi você? Pode ignorar este e-mail: sua senha continua a mesma.",
    ],
  });

  return { subject: "Crie uma nova senha", html, text };
}