// auth.config.ts
import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 1 dia
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const username = auth?.user?.name;
      const { pathname } = nextUrl;

      // 1. Rotas estritamente públicas (inclui webhook/callback do UploadThing)
      const publicRoutes = ["/login", "/api/auth", "/api/uploadthing"];
      if (publicRoutes.some((route) => pathname.startsWith(route))) {
        return true;
      }

      // 2. Regra restrita para a rota /register (só o thiagorf logado)
      if (pathname.startsWith("/register")) {
        return isLoggedIn && username === "thiagorf";
      }

      // 3. Se não estiver logado:
      if (!isLoggedIn) {
        // Chamadas de API / dados recebem 401 JSON em vez de redirect HTML para /login
        const isDataRoute =
          pathname.startsWith("/Routes/") || pathname.startsWith("/api/");

        if (isDataRoute) {
          return NextResponse.json(
            { error: "Não autenticado" },
            { status: 401 },
          );
        }

        // Páginas normais seguem o fluxo padrão (NextAuth redireciona para /login)
        return false;
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
