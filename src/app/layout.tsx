import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import type { Metadata } from "next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shopbd.com";

export const metadata: Metadata = {
  title: {
    default: "ShopBD - Premium eCommerce Platform | Best Online Shopping in Bangladesh",
    template: "%s | ShopBD",
  },
  description:
    "Bangladesh's leading online shopping destination. Discover electronics, fashion, home & living, beauty, and more at unbeatable prices. Free delivery on orders over ৳999.",
  keywords: [
    "ShopBD",
    "eCommerce",
    "Bangladesh",
    "Online Shopping",
    "Electronics",
    "Fashion",
    "Home & Living",
    "Beauty",
    "Deals",
    "Free Delivery",
    "Best Prices",
    "BDT",
  ],
  authors: [{ name: "ShopBD Team", url: SITE_URL }],
  creator: "ShopBD",
  publisher: "ShopBD",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "bn-BD": "/bn",
    },
  },
  icons: {
    icon: [
      { url: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg", sizes: "32x32" },
    ],
    apple: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "ShopBD",
    title: "ShopBD - Premium eCommerce Platform",
    description:
      "Bangladesh's leading online shopping destination. Discover electronics, fashion, home & living, beauty, and more at unbeatable prices.",
    images: [
      {
        url: `${SITE_URL}/og-default.png`,
        width: 1200,
        height: 630,
        alt: "ShopBD - Premium eCommerce Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShopBD - Premium eCommerce Platform",
    description:
      "Bangladesh's leading online shopping destination. Best prices and fast delivery.",
    images: [`${SITE_URL}/og-default.png`],
    site: "@shopbd",
    creator: "@shopbd",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
  category: "eCommerce",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="dns-prefetch" href="//cdn.jsdelivr.net" />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster position="top-right" richColors />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
