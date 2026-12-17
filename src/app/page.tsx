import Link from "next/link";
import DocumentBrowser from "@/components/DocumentBrowser";
import Reveal from "@/components/Reveal";
import { IconArrow, IconBolt, IconLock, IconNoWatermark, IconPrint } from "@/components/Icons";
import { PRESETS } from "@/lib/presets";
import { SITE, asset } from "@/lib/site";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url,
        logo: `${SITE.url}/img/logo-512.png`,
        email: SITE.email,
      },
      {
        "@type": "WebSite",
        name: SITE.name,
        url: SITE.url,
        description: SITE.tagline,
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow anim-in">BOKIT Travel Document Studio</p>
            <h1 className="anim-in anim-d1">Passport &amp; visa photos, ready in seconds.</h1>
            <p className="lead anim-in anim-d2">
              Pick your country, add any portrait, and BOKIT automatically aligns your face, cleans the background to official rules, and exports an exact-size
              JPG or printable 4×6 sheet — completely free, right in your browser.
            </p>
            <div className="hero-actions anim-in anim-d3">
              <Link className="btn btn-primary" href="/passport-photo/">
                Open Photo Studio <IconArrow width={18} height={18} />
              </Link>
              <a className="btn btn-ghost" href="#documents">
                Browse {PRESETS.length} documents
              </a>
            </div>
            <ul className="trust anim-in anim-d4">
              <li>
                <IconLock width={17} height={17} /> Nothing ever uploaded
              </li>
              <li>
                <IconNoWatermark width={17} height={17} /> Free, zero watermark
              </li>
              <li>
                <IconBolt width={17} height={17} /> On-device AI background cleanup
              </li>
              <li>
                <IconPrint width={17} height={17} /> Digital JPG &amp; 4×6 print sheet
              </li>
            </ul>
          </div>

          <div className="hero-art">
            <img
              src={asset("/img/hero.webp")}
              alt="Passport booklet, visa photo frame, travel stamp, and boarding pass illustration"
              width={1152}
              height={864}
              fetchPriority="high"
            />
            <div className="hero-stamp">
              <IconLock width={15} height={15} />
              100% on-device processing
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <h2>Three steps, zero studio fee</h2>
              <p className="muted">Built to save you a trip to the photo booth while keeping every pixel private.</p>
            </div>
            <ol className="steps">
              <li>
                <span className="step-num">1</span>
                <h3>Choose your document</h3>
                <p className="muted small">
                  US passport, DS-160, UK digital, Schengen visa, Canada IRCC, Ghana, India, and 13 more official presets.
                </p>
              </li>
              <li>
                <span className="step-num">2</span>
                <h3>Add any portrait</h3>
                <p className="muted small">
                  On-device face landmarks center and level your head while AI replaces busy backgrounds with clean white or light grey.
                </p>
              </li>
              <li>
                <span className="step-num">3</span>
                <h3>Download &amp; submit</h3>
                <p className="muted small">
                  Save a portal-ready JPG tuned under the KB cap, or a 300 DPI 4×6 sheet to print at any pharmacy or photo shop.
                </p>
              </li>
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="section" id="documents">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <h2>Pick your country or document</h2>
              <p className="muted">Every preset locks exact millimeter dimensions, head height ratios, and file size limits.</p>
            </div>
            <DocumentBrowser />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap two-col">
          <Reveal>
            <article className="feature-card">
              <div className="feature-art">
                <img
                  src={asset("/img/privacy.webp")}
                  alt="Laptop with biometric portrait locked behind a security shield"
                  width={900}
                  height={675}
                  loading="lazy"
                />
              </div>
              <div>
                <h2>Private by architecture</h2>
                <p className="muted">
                  Face detection, background removal, cropping, and JPG compression run locally on your phone or computer. BOKIT never receives, stores, or sees
                  your photos — close the tab and everything disappears.
                </p>
              </div>
            </article>
          </Reveal>

          <Reveal delayMs={110}>
            <article className="feature-card">
              <div className="feature-art">
                <img
                  src={asset("/img/roadmap.webp")}
                  alt="World map with travel route, eSIM card, suitcase, and calendar"
                  width={900}
                  height={675}
                  loading="lazy"
                />
              </div>
              <div>
                <h2>
                  Built for global mobility <span className="tag">Roadmap</span>
                </h2>
                <p className="muted">
                  BOKIT starts with biometric passport &amp; visa photos. Next up: interactive passport visa-entry rules, a Schengen 90/180-day stay calculator,
                  and a live travel eSIM price comparator.
                </p>
              </div>
            </article>
          </Reveal>
        </div>
      </section>
    </>
  );
}
