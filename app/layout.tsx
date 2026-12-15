import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { CommandPaletteProvider } from "@/components/search/command-palette-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RegisterSw } from "@/components/pwa/register-sw";
import { ShortcutsDialog } from "@/components/layout/shortcuts-dialog";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://geektools.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "GeekTools",
    template: "%s | GeekTools",
  },
  description: "The tools you need. Nothing you don't.",
  openGraph: {
    type: "website",
    siteName: "GeekTools",
    title: { default: "GeekTools", template: "%s | GeekTools" },
    description: "The tools you need. Nothing you don't.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GeekTools",
    description: "The tools you need. Nothing you don't.",
  },
  icons: { icon: "/icon", apple: "/apple-icon" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <RegisterSw />
          <ShortcutsDialog />
          <CommandPaletteProvider>
            <a
              href="#main-content"
              className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-md focus:px-3 focus:py-2"
            >
              Skip to main content
            </a>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
                {children}
              </div>
              <Footer />
            </div>
            <Toaster position="bottom-center" richColors closeButton />
          </CommandPaletteProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
