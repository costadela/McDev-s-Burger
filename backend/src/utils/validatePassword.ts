const COMMON_PASSWORDS = [
  "12345678",
  "123456789",
  "senha123",
  "password",
  "qwerty123",
  "11111111",
];

// Devolve a mensagem de erro, ou null se a senha estiver ok
export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "A senha deve ter pelo menos 8 caracteres";
  }
  if (COMMON_PASSWORDS.includes(password.toLowerCase())) {
    return "Essa senha é muito comum, escolha outra";
  }
  // O bcrypt só considera os primeiros 72 bytes
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "A senha deve ter no máximo 72 caracteres";
  }
  return null;
}