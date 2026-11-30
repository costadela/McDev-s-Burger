import { rateLimit } from "express-rate-limit";

// Máximo de 5 tentativas de login erradas a cada 15 minutos, por IP
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos (em milissegundos)
  limit: 5,                 // tentativas permitidas nessa janela
  skipSuccessfulRequests: true, // login certo não conta, só os errados
  standardHeaders: "draft-8",   // informa o limite nos headers da resposta
  legacyHeaders: false,
  message: { message: "Muitas tentativas. Tente novamente em 15 minutos." },
});

// Máximo de 5 cadastros por hora, por IP (protege contra robôs criando contas em massa)
export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora (em milissegundos)
  limit: 5,                 // cadastros permitidos nessa janela
  standardHeaders: "draft-8",
  legacyHeaders: false,
 message: { message: "Muitos cadastros a partir desta rede. Tente novamente em 1 hora." },
});

// Máximo de 3 pedidos de recuperação por hora, por IP
export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitos pedidos de recuperação. Tente novamente em 1 hora." },
});

// Máximo de 10 tentativas de redefinição a cada 15 minutos, por IP
export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas tentativas. Tente novamente em 15 minutos." },
});