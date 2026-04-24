import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DOMichelis - Traversal DOM Tree dengan BFS dan DFS",
  description: "Aplikasi traversal pohon HTML (DOM Tree) menggunakan algoritma Breadth First Search (BFS) dan Depth First Search (DFS)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
