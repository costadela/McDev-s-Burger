import { useState } from "react";
import { Link } from "react-router-dom";
import Input from "../components/Input.tsx";
import Button from "../components/Button.tsx";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false); // false = formulário | true = tela de confirmação
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/esqueci-senha`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message);
        return;
      }

      // Deu certo: troca o formulário pela confirmação
      setSent(true);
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

        {sent ? (
          // ESTADO 2: confirmação
          <>
            <h1 className="w-full text-lg font-bold">Verifique seu e-mail</h1>
            <p className="w-full text-sm text-neutral-300">
              Se houver uma conta com <strong className="text-white">{email}</strong>, o link
              chega em alguns minutos. Confira também a pasta de spam.
            </p>
            <p className="w-full text-sm text-neutral-400">
              O link vale por 30 minutos e só pode ser usado uma vez.
            </p>
            <Link to="/login" className="w-full">
              <Button title="Voltar para o login" type="button" />
            </Link>
          </>
        ) : (
          // ESTADO 1: formulário
          <form onSubmit={handleSubmit} className="flex w-full flex-col items-center gap-3">
            <h1 className="w-full text-lg font-bold">Esqueceu a senha?</h1>
            <p className="w-full text-sm text-neutral-300">
              Informe o e-mail da sua conta para receber um link de redefinição.
            </p>

            <Input
              placeholder="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && <p className="w-full text-sm text-[#ffa41b]">{error}</p>}

            <Button title={loading ? "Enviando..." : "Enviar link"} type="submit" />
            <Link to="/login" className="w-full">
              <Button title="Voltar para o login" variant="outline" type="button" />
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;