import type { Metadata } from "next";
import { Suspense } from "react";
import { Bricolage_Grotesque, Newsreader } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz", "wdth"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "RoomRecon",
  description: "Rental search where the description is the truth.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${newsreader.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}><Navbar /></Suspense>
        {children}
      </body>
    </html>
  );
}
