import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "./ClientLayout";

export const metadata: Metadata = {
  title: "cuatrodos",
  description: "Fotografía y videos por Rodolfo L. Castillo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased py-8 px-35 min-h-screen bg-white dark:bg-black">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
