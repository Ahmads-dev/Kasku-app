import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Navigation } from "@/components/Navigation";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KasKu — Personal Finance Tracker",
  description: "Fast, lightweight, offline-capable personal finance tracker.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KasKu",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} min-h-screen bg-[#F4F7FB] text-slate-900 antialiased`}>
        {/* Static Liquid Glass Ambient Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div
            className="absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-70 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(147, 197, 253, 0.45) 0%, rgba(196, 181, 253, 0.15) 60%, transparent 100%)',
            }}
          />
          <div
            className="absolute -right-24 top-1/4 h-[26rem] w-[26rem] rounded-full opacity-70 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(196, 181, 253, 0.45) 0%, rgba(165, 180, 252, 0.18) 60%, transparent 100%)',
            }}
          />
          <div
            className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full opacity-60 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(186, 230, 253, 0.45) 0%, rgba(221, 214, 254, 0.15) 60%, transparent 100%)',
            }}
          />
        </div>

        <div className="relative mx-auto min-h-screen max-w-md">
          {children}
          <Navigation />
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('ServiceWorker registration successful with scope: ', registration.scope);
                    },
                    function(err) {
                      console.log('ServiceWorker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
