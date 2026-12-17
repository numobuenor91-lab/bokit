import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms and conditions governing your use of ${SITE.name} passport photo and travel document tools.`,
  alternates: { canonical: `${SITE.url}/terms/` },
};

export default function Terms() {
  return (
    <div className="narrow section prose">
      <p className="eyebrow">Legal</p>
      <h1>Terms of Use</h1>
      <div className="legal-meta">
        <span>Effective date: {SITE.updated}</span>
        <span>Operator: {SITE.operator}</span>
        <span>Contact: {SITE.email}</span>
      </div>

      <p>
        By accessing or using {SITE.name} ({SITE.url}), you agree to these Terms of Use. If you do not agree, please discontinue use of the website.
      </p>

      <h2>1. Independent Service — No Government Affiliation</h2>
      <p>
        {SITE.name} is an independent software utility. We are <strong>not</strong> a government agency and are not affiliated with, endorsed by, or authorized
        by the U.S. Department of State, USCIS, HM Passport Office (UK), IRCC (Canada), the European Commission, the Ghana Passport Office, or any other
        government, embassy, consulate, or visa center.
      </p>

      <h2>2. Photo Specifications &amp; Your Responsibility</h2>
      <p>
        Document dimensions, head-height ratios, background colors, and upload limits displayed on {SITE.name} are compiled from publicly available guidance for
        convenience. Official requirements change frequently and individual embassies, portals, or officers may apply stricter standards (for example, rejecting
        digitally edited backgrounds or requiring commercial studio prints for specific applications).
      </p>
      <ul>
        <li>
          You are solely responsible for reviewing your exported photo and verifying current official instructions with the issuing authority before printing or
          submitting an application.
        </li>
        <li>
          Automated face-landmark checks and AI background removal are visual aids only and do not constitute an official compliance review or acceptance
          guarantee.
        </li>
      </ul>

      <h2>3. Permitted Use &amp; Image Rights</h2>
      <p>
        You may use {SITE.name} for lawful personal or authorized business document preparation. You represent that you own or have permission to process any
        photograph you load into the tool, and you agree not to:
      </p>
      <ul>
        <li>Use the site to create fraudulent, forged, or misleading identity documents;</li>
        <li>Attempt to disrupt, scrape at abusive rates, reverse-engineer, or impair the availability of the website; or</li>
        <li>Circumvent security headers or misuse third-party ad or referral mechanisms.</li>
      </ul>

      <h2>4. Intellectual Property</h2>
      <p>
        You retain full ownership of every photograph you load into and export from {SITE.name}. The {SITE.name} name, logo, illustrations, source code, layout,
        and written content are protected by copyright and other intellectual property laws and may not be copied or redistributed as a competing site without
        permission.
      </p>

      <h2>5. Third-Party Links, Ads &amp; Affiliates</h2>
      <p>
        {SITE.name} may display advertisements and links to third-party websites and services, including affiliate links from which we may earn a commission. We
        do not control and are not responsible for the content, availability, pricing, or practices of any third-party site. Your use of third-party services is
        governed by their own terms and privacy policies.
      </p>

      <h2>6. Disclaimer of Warranties</h2>
      <p>
        {SITE.name} and all tools, specifications, and exported files are provided on an <strong>&ldquo;AS IS&rdquo;</strong> and{" "}
        <strong>&ldquo;AS AVAILABLE&rdquo;</strong> basis without warranties of any kind, whether express, implied, or statutory, including implied warranties of
        merchantability, fitness for a particular purpose, accuracy, or non-infringement. We do not guarantee that any photo produced using {SITE.name} will be
        accepted by any portal, consulate, or passport authority.
      </p>

      <h2>7. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by applicable law, {SITE.operator} and its contributors shall not be liable for any indirect, incidental, special,
        consequential, or punitive damages, or for any loss of fees, missed flights, delayed visas, rejected applications, printing costs, or lost profits
        arising from your use of, or inability to use, {SITE.name}.
      </p>

      <h2>8. Changes &amp; Contact</h2>
      <p>
        We may modify or discontinue features or update these Terms at any time by posting the revised version on this page. Continued use of {SITE.name} after
        changes take effect constitutes acceptance of the updated Terms. Please also review our <Link href="/privacy/">Privacy Policy</Link>. Questions may be
        sent to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </div>
  );
}
