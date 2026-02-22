import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CUATRO DOS",
  description: "Fotografía y videos por Rodolfo L. Castillo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
