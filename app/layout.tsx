import "./globals.css";
import type { ReactNode } from "react";
import Header from "@/components/layout/Header";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-100 text-stone-900 antialiased">
        <Header />
        {children}
      </body>
    </html>
  );
}
