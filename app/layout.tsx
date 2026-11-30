import type { Metadata } from "next";
import { StructuredData } from "@/components/seo/structured-data";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { PROGRAM } from "@/lib/config/program";
import {
  REGISTRATION_URL,
  SEO_DESCRIPTION,
  SEO_KEYWORDS,
  SEO_TITLE,
  SITE_COUNTRY,
  SITE_COUNTRY_CODE,
  SITE_LOCALE,
  SITE_URL,
} from "@/lib/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SEO_TITLE,
    template: `%s | ${PROGRAM.shortName} ${SITE_COUNTRY}`,
  },
  description: SEO_DESCRIPTION,
  applicationName: `${PROGRAM.name} Program`,
  keywords: SEO_KEYWORDS,
  authors: [{ name: `${PROGRAM.name} Program` }],
  creator: `${PROGRAM.name} Program`,
  publisher: `${PROGRAM.name} Program`,
  category: "Education",
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: `${PROGRAM.name} Program`,
    locale: SITE_LOCALE,
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "contact:phone": PROGRAM.contactPhone,
    "contact:number": PROGRAM.contactPhone,
    "geo.region": SITE_COUNTRY_CODE,
    "geo.country": SITE_COUNTRY,
    "geo.placename": SITE_COUNTRY,
    "program:location": SITE_COUNTRY,
    "program:contact": PROGRAM.contactPhone,
    "registration:url": REGISTRATION_URL,
    "registration:link": REGISTRATION_URL,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <StructuredData />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
