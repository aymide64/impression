import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Impression — Numbers, not scattered comments.",
  description:
    "Collect ratings in five areas. See the counts behind each score. Compare results as your project improves.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#f5f4f0] text-[#0e1116] selection:bg-[#d8f36a] selection:text-[#0e1116]">
        {children}
      </body>
    </html>
  );
}
