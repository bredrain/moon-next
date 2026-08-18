import type { Metadata } from "next";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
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
       <head>
        <link rel="stylesheet" href="https://use.typekit.net/fge7ktw.css"/>
      </head>
      <body>{children}</body>
    </html>
  );
}
