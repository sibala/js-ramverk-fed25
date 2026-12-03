import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Order confirmation" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-3xl px-4 py-10">{children}</body>
    </html>
  );
}
