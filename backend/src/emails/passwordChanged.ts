import { renderEmail, type EmailContent } from "./layout.ts";

// Aviso enviado DEPOIS que a senha foi trocada: se não foi o dono da conta, ele fica sabendo na hora
export function passwordChangedEmail(name: string, forgotPasswordUrl: string): EmailContent {
  const when = new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });

  const { html, text } = renderEmail({
    preview: "A senha da sua conta acabou de ser alterada.",
    title: `Olá, ${name}!`,
    paragraphs: [
      `A senha da sua conta no McDev's Burger foi alterada em ${when} (horário de Brasília).`,
      "Se foi você, está tudo certo: não precisa fazer nada.",
    ],
    button: { label: "Não fui eu: proteger minha conta", url: forgotPasswordUrl },
    notes: [
      "🔒 Se não foi você, use o botão acima para criar uma nova senha agora mesmo. Alguém pode ter acessado o seu e-mail: troque a senha dele também.",
    ],
  });

  return { subject: "Sua senha foi alterada", html, text };
}