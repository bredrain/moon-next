import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer/Footer";
import { Header } from "@/components/layout/Header/Header";
import {
  getFooterBottomNavigation,
  getPrimaryNavigation,
} from "@/lib/wordpress";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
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
  const [navigation, footerBottomNavigation] = await Promise.all([
    getPrimaryNavigation(),
    getFooterBottomNavigation(),
  ]);

  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/fge7ktw.css" />
      </head>
      <body>
        <Header navigation={navigation} />
        {children}
        <Footer bottomNavigation={footerBottomNavigation} />
      </body>
    </html>
  );
}
