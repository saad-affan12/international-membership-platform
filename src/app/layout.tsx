import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PrototypeProvider } from "@/context/prototype-state";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

function resolveSiteUrl(): URL {
  try {
    const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (productionHost) {
      return new URL(
        productionHost.startsWith("http")
          ? productionHost
          : `https://${productionHost}`
      );
    }
    const previewHost = process.env.VERCEL_URL?.trim();
    if (previewHost) {
      return new URL(
        previewHost.startsWith("http") ? previewHost : `https://${previewHost}`
      );
    }
    const explicitAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
    if (explicitAppUrl) {
      return new URL(explicitAppUrl);
    }
  } catch {
    // Fallback cleanly if an invalid environment URL is configured
  }
  return new URL("http://localhost:3006");
}

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: {
    default: "Vaultline | International USD Treasury & Cross-Border Wallet (Demo)",
    template: "%s | Vaultline",
  },
  description:
    "UAE-based international fintech USD wallet demonstration with EN/AR RTL support, multi-currency equivalents, KYC verification, 20 crypto activation routes, and role-isolated portals.",
  openGraph: {
    type: "website",
    title: "Vaultline | International USD Treasury & Cross-Border Wallet (Demo)",
    description:
      "Interactive international fintech client demonstration: User Dashboard, Virtual USD Card, Double-Entry Transfers, KYC Governance, and 20 Cryptocurrencies.",
    siteName: "Vaultline Demo Platform",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vaultline | International Fintech Wallet Demo",
    description:
      "Zero-config interactive fintech demo featuring USD core accounting, AED/SAR/QAR/INR/PKR conversions, KYC review, and 20 crypto routes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <PrototypeProvider>{children}</PrototypeProvider>
      </body>
    </html>
  );
}
