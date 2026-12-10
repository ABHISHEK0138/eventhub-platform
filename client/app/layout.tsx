
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventHub | Event Management Platform",
  description: "Create, publish and manage events with EventHub.",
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
