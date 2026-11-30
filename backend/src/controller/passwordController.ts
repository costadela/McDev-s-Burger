import type { Request, Response } from "express";
import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { prisma } from "../db.ts";
import { sendEmail } from "../config/email.ts";
import { passwordResetEmail } from "../emails/passwordReset.ts";
import { passwordChangedEmail } from "../emails/passwordChanged.ts";
import { validatePassword } from "../utils/validatePassword.ts";

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutos

const GENERIC_MESSAGE =
  "Se esse e-mail estiver cadastrado, você receberá um link para redefinir a senha.";

// SHA-256: o token é aleatório e longo, ninguém adivinha. Não precisa da lentidão do bcrypt
export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const normalizedEmail = String(req.body?.email ?? "").trim().toLowerCase();

    // 400: dados faltando
    if (!normalizedEmail) {
      return res.status(400).json({ message: "Informe o e-mail" });
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user) {
      // 32 bytes aleatórios = 64 caracteres: impossível de adivinhar
      const token = crypto.randomBytes(32).toString("hex");

      // Pediu de novo? Os links antigos, ainda não usados, deixam de valer
      await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, usedAt: null },
      });

      // No banco vai só o HASH. O token puro segue apenas no e-mail
      await prisma.passwordResetToken.create({
        data: {
          tokenHash: hashToken(token),
          userId: user.id,
          expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        },
      });

      const link = `${process.env.FRONTEND_URL}/redefinir-senha?token=${token}`;

      try {
        await sendEmail(user.email, passwordResetEmail(user.name, link));
      } catch (emailError) {
        // Registra o erro para você, mas NÃO muda a resposta:
        // se mudasse, revelaria que este e-mail existe
        console.error("Erro ao enviar e-mail de recuperação:", emailError);
      }
    }

    // 200: sempre a mesma resposta
    return res.status(200).json({ message: GENERIC_MESSAGE });
  } catch (error) {
    // 500: erro inesperado (banco fora do ar, etc.)
    console.error("Erro no esqueci a senha:", error);
    return res.status(500).json({ message: "Erro interno, tente novamente" });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const token = String(req.body?.token ?? "");
    const password = String(req.body?.password ?? "");

    // 400: dados faltando
    if (!token || !password) {
      return res.status(400).json({ message: "Dados incompletos" });
    }

    // 400: mesmas regras de senha do cadastro
    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    // Procura pelo HASH: o banco nunca viu o token puro
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });

    // 400: não existe, já foi usado ou venceu (mesma mensagem para os três casos)
    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      return res
        .status(400)
        .json({ message: "Link inválido ou expirado. Peça um novo." });
    }

    // Marca como usado ANTES de trocar a senha, e só se ainda não estiver usado.
    // Se duas requisições chegarem juntas com o mesmo link, só uma passa daqui
    const marked = await prisma.passwordResetToken.updateMany({
      where: { id: resetToken.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (marked.count === 0) {
      return res
        .status(400)
        .json({ message: "Link inválido ou expirado. Peça um novo." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // O update devolve o usuário atualizado: usamos o e-mail e o nome dele para o aviso
    const user = await prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: passwordHash },
    });

    try {
      await sendEmail(
        user.email,
        passwordChangedEmail(user.name, `${process.env.FRONTEND_URL}/esqueci-senha`)
      );
    } catch (emailError) {
      // A senha JÁ foi trocada: uma falha no aviso não pode virar erro para o usuário
      console.error("Erro ao enviar aviso de senha alterada:", emailError);
    }

    // 200: senha trocada
    return res
      .status(200)
      .json({ message: "Senha redefinida! Faça login com a nova senha." });
  } catch (error) {
    // 500: erro inesperado
    console.error("Erro ao redefinir senha:", error);
    return res.status(500).json({ message: "Erro interno, tente novamente" });
  }
};