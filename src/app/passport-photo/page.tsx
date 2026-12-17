import type { Metadata } from "next";
import DocumentBrowser from "@/components/DocumentBrowser";
import PhotoMaker from "@/components/PhotoMaker";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Passport & Visa Photo Studio (AI Background Removal, No Upload)",
  description:
    "Make passport, visa and ID photos online for free with BOKIT. 20+ country presets, automatic face alignment, on-device AI background removal, and 4x6 print sheets.",
  alternates: { canonical: `${SITE.url}/passport-photo/` },
};

export default function PassportPhotoPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">{SITE.name} Studio</p>
          <h1>Passport &amp; visa photo maker</h1>
          <p className="muted">
            Select a document, add your portrait, and download an exact-size digital JPG or printable 4×6 sheet. Free, no watermark, nothing uploaded.
          </p>
        </div>
      </section>
      <section className="wrap">
        <PhotoMaker initialSlug="us-passport" selectable />
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>Browse all 20 document presets</h2>
            <p className="muted">Open a dedicated page with full official rules, checklists, and FAQs for your document.</p>
          </div>
          <DocumentBrowser />
        </div>
      </section>
    </>
  );
}
