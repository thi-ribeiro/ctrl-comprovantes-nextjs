// auth.config.ts
import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login", // <-- ESSENCIAL para o NextAuth saber para onde mandar
  },
  providers: [], // seus provedores ou credentials config básica
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const username = auth?.user?.name;
      const { pathname } = nextUrl;

      // 1. Rotas estritamente públicas (qualquer um acessa)
      const publicRoutes = ["/login", "/api/auth"];
      if (publicRoutes.some((route) => pathname.startsWith(route))) {
        return true;
      }

      // 2. Regra restrita para a rota /register (só o thiagorf logado)
      if (pathname.startsWith("/register")) {
        return isLoggedIn && username === "thiagorf";
      }

      // 3. Para todo o resto do sistema, exige apenas estar logado
      return isLoggedIn;
    },
  },
} satisfies NextAuthConfig;
