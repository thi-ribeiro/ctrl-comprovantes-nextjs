// auth.ts (ou onde está sua config principal)
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { pool } from "@/app/lib/db";
import bcrypt from "bcryptjs";
import { RowDataPacket } from "mysql2";
import { authConfig } from "@/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        username: { label: "Usuário", type: "text" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        try {
          const [rows] = await pool.query<RowDataPacket[]>(
            "SELECT * FROM usuarios WHERE username = ?",
            [credentials.username],
          );

          const user = rows[0];
          if (!user) return null;

          const passwordsMatch = await bcrypt.compare(
            credentials.password as string,
            user.password,
          );

          if (!passwordsMatch) return null;

          return {
            id: user.idusuario.toString(),
            name: user.username,
          };
        } catch (error) {
          console.error("Erro no login:", error);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
});