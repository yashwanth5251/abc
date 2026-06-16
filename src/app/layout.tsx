import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { AppNav } from "@/components/layout/app-nav";
import { PackingAdvisorChatbot } from "@/components/chat/packing-advisor-chatbot";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pallet Freight Estimator",
  description: "LTL pallet planning, container packing, freight class, and warehouse load planning."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AppNav />
          {children}
          <PackingAdvisorChatbot />
        </ThemeProvider>
      </body>
    </html>
  );
}
