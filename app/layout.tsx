import type { Metadata } from "next";
import Script from "next/script";
import { keywordsFor } from "@/lib/keywords";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { OG_IMAGE, SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AI Crawler Checker for robots.txt and llms.txt | Suede Signal",
  description:
    "Free AI crawler checker: test robots.txt for OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot and Bingbot, plus llms.txt and schema, with ranked fixes.",
  alternates: { canonical: "/" },
  keywords: keywordsFor("/"),
  openGraph: {
    title: "AI Crawler Checker for robots.txt and llms.txt | Suede Signal",
    description:
      "Free AI crawler checker: test robots.txt for OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot and Bingbot, plus llms.txt and schema, with ranked fixes.",
    url: SITE_URL,
    siteName: "Suede Signal",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Suede Signal: free AI crawler checker for robots.txt, llms.txt and schema",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Crawler Checker for robots.txt and llms.txt | Suede Signal",
    description:
      "Free AI crawler checker: test robots.txt for OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot and Bingbot, plus llms.txt and schema, with ranked fixes.",
    images: [OG_IMAGE],
  },
};

const orgSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "alternateName": ["Suede AI","Suede Labs AI","Suede Labs"],
      "parentOrganization": {"@type":"Organization","@id":"https://jcinvestmentgroup.ventures/#organization","name":"JC Investment Group LLC","url":"https://jcinvestmentgroup.ventures/"},
      "address": {"@type":"PostalAddress","streetAddress":"138 Victorian Lane","addressLocality":"Jupiter","addressRegion":"FL","postalCode":"33458","addressCountry":"US"},
      "hasMerchantReturnPolicy": {"@type":"MerchantReturnPolicy","@id":"https://suedeai.ai/terms#money-back-policy","name":"90-day money-back policy","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":90,"returnFees":"https://schema.org/FreeReturn","refundType":"https://schema.org/FullRefund","merchantReturnLink":"https://suedeai.ai/terms#money-back-policy"},

      "@type": "Organization",
      "@id": "https://suedeai.ai/#organization",
      name: "Suede",
      url: "https://suedeai.ai",
      foundingDate: "2024",
      founder: { "@id": "https://suedeai.ai/founder#person" },
      sameAs: [
        "https://suedeai.org/",
        "https://github.com/Suede-AI",
        "https://x.com/AISUEDE",
        "https://www.linkedin.com/company/suede-labs",
        "https://www.wikidata.org/wiki/Q141169484",
      ],
    },
    {
      "@type": "Person",
      "@id": "https://suedeai.ai/founder#person",
      name: "Jason Colapietro",
      url: "https://suedeai.ai/founder",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Suede Signal",
      url: SITE_URL,
      publisher: { "@id": "https://suedeai.ai/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "Suede Signal",
      url: SITE_URL,
      provider: { "@id": "https://suedeai.ai/#organization" },
      applicationCategory: "SEOApplication",
      operatingSystem: "Web",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": "https://suedeai.ai/#organization" },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        {children}
      <nav aria-label="Site reference" style={{ padding: "1rem", textAlign: "center", fontSize: "0.875rem" }}><a href="/ai-instructions">AI Instructions</a></nav>
        {/* Light · Dark · AI agent view switch shared by every Suede site (suedeai.ai/agent-view.js). */}
        <Script src="https://suedeai.ai/agent-view.js" strategy="lazyOnload" />
        {/* Email sign-up card (public/email-signup.js): a small card that invites a visitor to get updates by email. It never blocks the page and one press closes it. Its options are listed at the top of that file. */}
        <script
          src="/email-signup.js"
          defer
          data-site="signal.suedeai.ai"
          data-name="Suede Signal"
          data-privacy="https://suedeai.org/privacy/"
        />
      </body>
    </html>
  );
}
