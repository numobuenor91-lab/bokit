import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import BokitLogo from "@/components/BokitLogo";
import { SITE } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: `${SITE.name} — Free Passport & Visa Photo Maker`, template: `%s | ${SITE.name}` },
  description:
    "Create biometric passport and visa photos in your browser for 20+ countries. Automatic face alignment, AI background removal, exact file sizes, and 4x6 print sheets — free and private.",
  openGraph: {
    siteName: SITE.name,
    type: "website",
    images: [{ url: `${SITE.url}/img/hero.webp`, width: 1152, height: 864, alt: `${SITE.name} passport and visa photo studio` }],
  },
  twitter: {
    card: "summary_large_image",
    images: [`${SITE.url}/img/hero.webp`],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
              <BokitLogo size={34} />
              <span>{SITE.name}</span>
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href="/passport-photo/" className="nav-cta">
                Photo Studio
              </Link>
              <Link href="/#documents" className="nav-hide-sm">
                Documents
              </Link>
              <Link href="/about/">About</Link>
              <Link href="/privacy/">Privacy</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <div className="footer-grid">
              <div>
                <div className="footer-brand">
                  <BokitLogo size={28} />
                  <span>{SITE.name}</span>
                </div>
                <p className="muted small">{SITE.tagline}. Everything runs locally in your web browser.</p>
              </div>
              <div>
                <p className="footer-head">Popular Sizes</p>
                <ul>
                  <li>
                    <Link href="/photo/us-passport/">US Passport (2×2 in)</Link>
                  </li>
                  <li>
                    <Link href="/photo/us-visa-ds160/">US Visa DS-160</Link>
                  </li>
                  <li>
                    <Link href="/photo/uk-passport/">UK Digital Passport</Link>
                  </li>
                  <li>
                    <Link href="/photo/schengen-visa/">Schengen Visa (35×45 mm)</Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="footer-head">More Documents</p>
                <ul>
                  <li>
                    <Link href="/photo/canada-visa/">Canada Visa (IRCC)</Link>
                  </li>
                  <li>
                    <Link href="/photo/ghana-passport/">Ghana Passport</Link>
                  </li>
                  <li>
                    <Link href="/photo/india-passport/">India Passport</Link>
                  </li>
                  <li>
                    <Link href="/passport-photo/">All 20 Documents →</Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="footer-head">Company &amp; Legal</p>
                <ul>
                  <li>
                    <Link href="/about/">About {SITE.name}</Link>
                  </li>
                  <li>
                    <Link href="/privacy/">Privacy Policy</Link>
                  </li>
                  <li>
                    <Link href="/terms/">Terms of Use</Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <p className="disclaimer">
                {SITE.name} is an independent software tool and is not affiliated with, endorsed by, or connected to any government, embassy, or passport agency.
                Official photo rules change periodically; always verify your final photo against the issuing authority&apos;s current guidelines before applying.
              </p>
              <span>© {new Date().getFullYear()} {SITE.name}</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
