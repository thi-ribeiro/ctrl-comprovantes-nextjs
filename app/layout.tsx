import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ComprovantesProvider } from "./Contexto/ComprovanteContext";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "Controle de Comprovantes",
  description: "Controle de comprovantes - Next.js 13 e typescript",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      // className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionProvider refetchOnWindowFocus={false} session={session}>
          <ComprovantesProvider>{children}</ComprovantesProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
