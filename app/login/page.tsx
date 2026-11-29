"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // O Auth.js faz o login usando a estratégia de credenciais que configuramos
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false, // Evita o redirecionamento automático para tratarmos o erro se houver
      });

      if (result?.error) {
        setError("Usuário ou senha inválidos.");
        setLoading(false);
        return;
      }

      // Se der tudo certo, redireciona para a página principal (ex: comprovantes ou dashboard)
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Erro ao fazer login:", err);
      setError("Ocorreu um erro inesperado.");
      setLoading(false);
    }
  };

  return (
    <div className="div-login-externo">
      <div>
        <h1 className="text-2xl font-bold mb-6 text-center">
          Log In
        </h1>

        {error && <div className="error-login-message">{error}</div>}

        <form onSubmit={handleSubmit} className="form-login">
          <div>
            <label className="block text-sm font-medium mb-1">Usuário</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Digite seu usuário"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
