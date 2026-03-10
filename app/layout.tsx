import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import ThemeRegistry from "@/components/ThemeRegistry";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "BytesStore",
  description: "A simple online store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <SessionProvider>
            <Navbar />
            <main style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 24px" }}>
              {children}
            </main>
          </SessionProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
