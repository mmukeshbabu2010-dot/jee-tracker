import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { ThemeApplier } from "@/components/ThemeApplier";
import {
  PREVIEW_IMAGE_SIZE,
  resolvePreviewImageUrl,
  resolveSiteUrl,
} from "@/lib/siteMeta";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const siteUrl = resolveSiteUrl(process.env);
const previewImage = resolvePreviewImageUrl(process.env);

const SITE_TITLE = "JEE Tracker";
const SITE_DESCRIPTION =
  "Free, offline-first JEE study tracker: syllabus progress, chapter-wise Theory, Questions and Revision tracking, exam countdowns, daily targets, courses, revision videos and local backups.";
const PREVIEW_IMAGE_ALT = "JEE Tracker — offline-first JEE study tracker";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_TITLE,
  manifest: `${basePath}/manifest.webmanifest`,
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: `${siteUrl}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${siteUrl}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: `${siteUrl}/icons/icon-192.png`, sizes: "192x192", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: `${siteUrl}/`,
    images: [
      {
        url: previewImage,
        width: PREVIEW_IMAGE_SIZE.width,
        height: PREVIEW_IMAGE_SIZE.height,
        alt: PREVIEW_IMAGE_ALT,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: previewImage, alt: PREVIEW_IMAGE_ALT }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c2410c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeApplier />
        <ServiceWorkerRegistrar />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
