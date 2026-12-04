import type { Metadata } from "next";
import { Sora, Geist_Mono } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} | Abstracta`,
  icons: { icon: "/abstracta-iso.svg" },
  description:
    "Test any website for hybrid post-quantum TLS key exchange (ML-KEM) and inspect its certificate chain.",
  openGraph: {
    url: SITE_URL,
    siteName: `${SITE_NAME} | Abstracta`,
    title: "Is my website post-quantum?",
    description:
      "Live TLS 1.3 handshake probe scoring post-quantum traffic encryption (X25519MLKEM768) and certificate authentication.",
    type: "website",
    images: [
      {
        url: "/og",
        width: 1200,
        height: 630,
        alt: "Is my website post-quantum? A check by Abstracta.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Is my website post-quantum?",
    description:
      "Score any website on post-quantum TLS key exchange (ML-KEM) and certificate readiness.",
    images: [
      {
        url: "/og",
        width: 1200,
        height: 630,
        alt: "Is my website post-quantum? A check by Abstracta.",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sora.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-white text-[#171717] font-sans antialiased selection:bg-[#754BDE] selection:text-white">
        {children}
      </body>
    </html>
  );
}
