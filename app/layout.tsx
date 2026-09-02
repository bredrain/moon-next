import type { Metadata } from "next";
import { Header } from "@/components/layout/Header/Header";
import { getPrimaryNavigation } from "@/lib/wordpress";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Lizaland",
  description: "Headless WordPress frontend for Lizaland.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const navigation = await getPrimaryNavigation();

  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/fge7ktw.css" />
      </head>
      <body>
        <Header navigation={navigation} />
        {children}
      </body>
    </html>
  );
}
