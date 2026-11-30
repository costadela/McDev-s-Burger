import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Input from "../components/Input.tsx";
import Button from "../components/Button.tsx";

const ResetPassword = () => {
  const navigate = useNavigate();

  // Lê o ?token=... do endereço (veio do botão do e-mail)
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");

    if (password !== confirmPassword) {
      setError("As senhas não são iguais");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/redefinir-senha`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message);
        return;
      }

      // Deu certo: vai para o login, que já mostra a mensagem verde
      navigate("/login", { state: { message: data.message } });
    } catch {
      setError("Não foi possível conectar ao servidor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black px-4 py-8">
      <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-xl border border-neutral-800 bg-black p-6 shadow-2xl">
        <Link to="/" className="mb-2 flex items-center justify-center transition-opacity hover:opacity-90">
          <img src="/logo.png" alt="McDev's Burger" className="h-20 w-auto" />
        </Link>

        {!token ? (
          // Sem token no endereço: alguém abriu a página direto, sem vir do e-mail
          <>
            <h1 className="w-full text-lg font-bold">Link inválido</h1>
            <p className="w-full text-sm text-neutral-300">
              Para criar uma nova senha, use o botão do e-mail que enviamos.
            </p>
            <Link to="/esqueci-senha" className="w-full">
              <Button title="Pedir um novo link" type="button" />
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex w-full flex-col items-center gap-3">
            <h1 className="w-full text-lg font-bold">Crie uma nova senha</h1>
            <p className="w-full text-sm text-neutral-300">Mínimo de 8 caracteres.</p>

            <Input
              placeholder="Nova senha"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Input
              placeholder="Confirme a nova senha"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {error && <p className="w-full text-sm text-[#ffa41b]">{error}</p>}

            <Button title={loading ? "Salvando..." : "Salvar nova senha"} type="submit" />
            <Link to="/esqueci-senha" className="w-full text-center text-sm text-neutral-400 hover:text-white">
              Link vencido? Peça um novo
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;