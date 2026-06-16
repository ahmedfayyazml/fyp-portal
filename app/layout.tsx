import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
// @ts-expect-error - The IDE TS server incorrectly flags CSS side-effect imports in Next.js 14 sometimes
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "FYP Supervision Portal",
  description: "Manage your Final Year Project easily and efficiently.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans min-h-screen bg-background antialiased text-slate-900 dark:text-slate-50">
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
