import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import BannedUserGuard from "@/components/BannedUserGuard";

export const metadata: Metadata = {
  title: "BoDu Aesthetic Sanctuary",
  description: "Curated artifacts for the modern home.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Manrope:wght@200..800&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased font-body-md bg-background text-on-surface selection:bg-secondary-container">
        <CartProvider>
          <BannedUserGuard />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
