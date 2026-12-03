import type { Metadata } from "next";
import IndexButton from "./IndexButton";
import "./globals.css";

export const metadata: Metadata = { title: "Book search" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-3xl px-4 py-10">
        {children}
        {/* Here, and not in the page: it's shown even when the search fails */}
        <IndexButton />
      </body>
    </html>
  );
}
