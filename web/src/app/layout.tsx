import type { Metadata, Viewport } from "next";
import { Archivo, Recursive, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700"],
});
const recursive = Recursive({
  variable: "--font-recursive",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const sourceCode = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: {
    default: "VK Industries | Sheet Metal & Pressing Components",
    template: "%s | VK Industries",
  },
  description:
    "ISO 9001:2015 certified manufacturer of precision sheet metal and pressing components in Chengalpattu, Tamil Nadu.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f4c5c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${recursive.variable} ${sourceCode.variable}`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0,0&display=swap"
        />
      </head>
      <body className="flex flex-col">{children}</body>
    </html>
  );
}
