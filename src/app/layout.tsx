import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { FluidPointer } from "@/components/FluidPointer";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { cn } from "@/lib/utils";

// Brand Book §03: Inter, with full Cyrillic (Ө, Ү) coverage.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "ESIS Developers — БМТТ",
    template: "%s · ESIS Developers",
  },
  description:
    "Боловсролын салбарын мэдээлэл солилцох HUB-ийн API-уудтай холбогдох хөгжүүлэгчийн портал. Боловсролын Мэдээллийн Технологийн Төв.",
  icons: { icon: "/brand/bmtt-mark-blue.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={cn("h-full", "antialiased", inter.variable, mono.variable)}>
      <body className="flex min-h-full flex-col">
        {children}
        <FluidPointer />
        <Toaster />
      </body>
    </html>
  );
}
