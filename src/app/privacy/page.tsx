import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.name} protects your privacy, processes photos locally on your device, and handles cookies, analytics, and advertising.`,
  alternates: { canonical: `${SITE.url}/privacy/` },
};

export default function Privacy() {
  return (
    <div className="narrow section prose">
      <p className="eyebrow">Legal</p>
      <h1>Privacy Policy</h1>
      <div className="legal-meta">
        <span>Effective date: {SITE.updated}</span>
        <span>Operator: {SITE.operator}</span>
        <span>Contact: {SITE.email}</span>
      </div>

      <p>
        Your privacy is central to how {SITE.name} ({SITE.url}) is engineered. This Privacy Policy explains what information is and is not collected when you
        visit our website or use our browser-based tools, and describes your privacy rights.
      </p>

      <h2>1. Your Photos &amp; Biometric Data Never Leave Your Device</h2>
      <p>
        All image processing in the {SITE.name} Photo Studio — including reading your selected image file, detecting facial landmarks, removing or replacing
        backgrounds, cropping, compressing JPEGs, and generating printable 4×6 sheets — executes <strong>100% locally inside your web browser</strong>.
      </p>
      <ul>
        <li>We do <strong>not</strong> upload your photographs to our servers or any third-party AI API.</li>
        <li>We do <strong>not</strong> collect, store, sell, or train models on your photographs or facial geometry.</li>
        <li>When you close or refresh the browser tab, your working image is cleared from browser memory.</li>
      </ul>

      <h2>2. Information Collected Automatically</h2>
      <p>
        Like most static websites delivered over a global content delivery network (Cloudflare Pages), basic technical request metadata — such as IP address,
        browser type, device operating system, referring URL, and pages requested — may be processed temporarily at the network edge to serve pages quickly,
        prevent abuse, and protect against denial-of-service attacks.
      </p>
      <p>
        We may also use aggregate website analytics to understand overall traffic, popular document presets, and page performance. We do not combine analytics
        data with personal photo content.
      </p>

      <h2>3. Cookies, Advertising &amp; Google AdSense</h2>
      <p>
        To keep {SITE.name} free to use, we may display third-party advertisements (including Google AdSense and partner ad networks). Third-party vendors,
        including Google, use cookies or similar identifiers to serve ads based on a user&apos;s prior visits to this website or other websites on the internet.
      </p>
      <ul>
        <li>
          Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to {SITE.name} and other sites across
          the web.
        </li>
        <li>
          You may opt out of personalized advertising at any time by visiting{" "}
          <a href="https://www.google.com/settings/ads" rel="noopener noreferrer" target="_blank">
            Google Ads Settings
          </a>
          , or opt out of participating third-party vendors&apos; use of cookies for personalized advertising at{" "}
          <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">
            aboutads.info/choices
          </a>{" "}
          (or{" "}
          <a href="https://www.youronlinechoices.eu/" rel="noopener noreferrer" target="_blank">
            youronlinechoices.eu
          </a>{" "}
          in Europe).
        </li>
        <li>
          Where required by law (such as in the European Economic Area, the United Kingdom, and Switzerland), we obtain your consent before placing non-essential
          advertising or analytics cookies. You can also manage or block cookies in your browser settings at any time; core photo editing works without cookies.
        </li>
      </ul>

      <h2>4. Affiliate Links &amp; Third-Party Websites</h2>
      <p>
        Some pages on {SITE.name} may contain outbound links to official government portals or recommended third-party services (such as travel insurance, eSIM
        providers, or visa filing services). If you click an affiliate link, the partner may place a referral cookie to credit {SITE.name} for the referral at no
        extra cost to you. We are not responsible for the privacy practices of external websites and encourage you to review their privacy policies.
      </p>

      <h2>5. Your Privacy Rights (GDPR, UK GDPR &amp; CCPA/CPRA)</h2>
      <p>
        Depending on where you live, you may have the right to request access to, correction of, deletion of, or restriction of personal data held about you,
        as well as the right to withdraw consent or opt out of targeted advertising. Because {SITE.name} operates without user accounts and does not store your
        photos, we generally hold no personal data about you beyond any email correspondence you initiate with us.
      </p>
      <p>
        To exercise any privacy right or ask a question, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We will respond within 30 days.
      </p>

      <h2>6. Children&apos;s Privacy</h2>
      <p>
        {SITE.name} is intended for general audiences and adults preparing travel documents (including parents or legal guardians formatting passport photos for
        their own children). We do not knowingly collect personal information from children under 13 (or the applicable age of digital consent in your country).
        If you believe a child has sent us personal information by email, please contact us so we can delete it promptly.
      </p>

      <h2>7. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy as we add new tools, ad partners, or legal disclosures. The &ldquo;Effective date&rdquo; at the top of this page
        shows when it was last revised. See also our <Link href="/terms/">Terms of Use</Link>.
      </p>
    </div>
  );
}
