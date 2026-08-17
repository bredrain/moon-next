import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Lizaland",
  description: "Headless WordPress frontend for Lizaland.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
