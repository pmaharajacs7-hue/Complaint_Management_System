import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { getSession } from "@/lib/session";
import { logout } from "./actions";
import RegisterSW from "@/components/RegisterSW";
import InstallPrompt from "@/components/InstallPrompt";

export const metadata: Metadata = {
  title: "Sekkarakudi Complaint Portal | கிராம குறைதீர்ப்பு மையம்",
  description:
    "Official online complaint portal for Sekkarakudi village. Residents can register complaints and track their resolution online.",
  applicationName: "கிராம குறைதீர்ப்பு மையம்",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "குறைதீர்ப்பு",
    statusBarStyle: "default",
  },
  verification: {
    google: "e9R8x5FGOQnxb3tUNjCQKspqJxTTAVB8q8cwnUrz-BM",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1f6b3a",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <html lang="ta">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;700&display=swap"
        />
      </head>
      <body>
        <header className="topbar">
          <div className="wrap">
            <Link href={session?.role === "president" ? "/president" : session ? "/user" : "/"}>
              கிராம குறைதீர்ப்பு மையம்
            </Link>
            {session && (
              <form action={logout}>
                <button type="submit">வெளியேறு</button>
              </form>
            )}
          </div>
        </header>
        <main className="wrap">{children}</main>
        <InstallPrompt />
        <RegisterSW />
      </body>
    </html>
  );
}
