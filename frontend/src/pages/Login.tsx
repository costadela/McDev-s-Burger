import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Input from "../components/Input.tsx";
import Button from "../components/Button.tsx";
import { UserContext } from "../contexts/UserContext.tsx";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Mensagens que outras páginas mandam ao redirecionar para o login (ex.: "Cadastro realizado!" ou "Faça login para adicionar ao carrinho")
  const successMessage = location.state?.message; // ex.: "Cadastro realizado!" (verde)
  const infoMessage = location.state?.info;       // ex.: "Faça login para adicionar ao carrinho"
  const redirectTo = location.state?.from ?? "/menu"; // para onde voltar depois do login

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { setUser } = useContext(UserContext);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include", // Envia cookies junto com a requisição
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message);
        setPassword("");
        return;
      }

      setUser(data);
      navigate(redirectTo); // Volta para onde a pessoa estava (ou /menu)
    } catch {
      setError("Não foi possível conectar ao servidor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col items-center gap-3 rounded-xl border border-neutral-800 bg-black p-6 shadow-2xl"
      >
        <Link
          to="/"
          className="mb-2 flex items-center justify-center transition-opacity hover:opacity-90"
        >
          <img src="/logo.png" alt="McDev's Burger" className="h-20 w-auto" />
        </Link>

        {/* Aviso de por que a pessoa caiu no login */}
        {infoMessage && !error && (
          <p className="w-full rounded-lg bg-[#ffa41b]/10 p-3 text-center text-sm text-[#ffa41b]">
            {infoMessage}
          </p>
        )}

        <Input
          placeholder="E-mail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          placeholder="Senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Link
          to="/esqueci-senha"
          className="w-full text-right text-sm text-neutral-400 hover:text-white"
        >
          Esqueci minha senha
        </Link>

        {successMessage && !error && (
          <p className="w-full text-sm text-green-500">{successMessage}</p>
        )}
        {error && <p className="w-full text-sm text-[#ffa41b]">{error}</p>}

        <Button title={loading ? "Entrando..." : "Login"} type="submit" />
        <Link to="/cadastro" className="w-full">
          <Button title="Não tem uma conta?" variant="outline" type="button" />
        </Link>
      </form>
    </div>
  );
};

export default Login;