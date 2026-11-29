import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";
import ClientLayout from "./ClientLayout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cooking Quest - Cook, Play, Learn",
  description: "Learn to cook through fun gameplay and unlock real recipes!",
  generator: "v0.dev",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClientLayout>
          <div className={inter.className}>{children}</div>
        </ClientLayout>
      </body>
    </html>
  );
}
