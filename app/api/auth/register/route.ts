import { NextResponse } from "next/server";
import { pool } from "@/app/lib/db";
import bcrypt from "bcryptjs";
import { RowDataPacket } from "mysql2";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { message: "Usuário e senha são obrigatórios." },
        { status: 400 },
      );
    }

    // 1. Verifica se o usuário já existe
    const [existingUsers] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM usuarios WHERE username = ?",
      [username],
    );

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { message: "Usuário já existe." },
        { status: 409 },
      );
    }

    // 2. Criptografa a senha com bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Insere o novo usuário no MySQL
    await pool.query(
      "INSERT INTO usuarios (username, password) VALUES (?, ?)",
      [username, hashedPassword],
    );

    return NextResponse.json(
      { message: "Usuário registrado com sucesso!", success: true },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erro ao registrar usuário:", error);
    return NextResponse.json(
      { message: "Erro interno no servidor.", success: false },
      { status: 500 },
    );
  }
}
