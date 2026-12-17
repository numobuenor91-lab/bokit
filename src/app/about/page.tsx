import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `About ${SITE.name}`,
  description: `Learn how ${SITE.name} builds fast, browser-local passport photo and global mobility tools with zero image uploads.`,
  alternates: { canonical: `${SITE.url}/about/` },
};

export default function About() {
  return (
    <div className="narrow section prose">
      <p className="eyebrow">About {SITE.name}</p>
      <h1>Simple, private tools for crossing borders.</h1>
      <p>
        {SITE.name} is an independent web studio creating practical, browser-based utilities for international travelers, students, remote workers, and visa
        applicants. We started with biometric passport and visa photos because turning a home portrait into a compliant 2×2 inch or 35×45 mm file should not
        require paying $15 at a booth or uploading your face to an unknown cloud server.
      </p>

      <h2>How our photo studio works</h2>
      <p>
        When you select a portrait in the <Link href="/passport-photo/">{SITE.name} Photo Studio</Link>, face landmark detection, eye-level alignment, AI
        background cleanup, JPEG size tuning, and 4×6 print sheet generation all run locally inside your web browser using WebAssembly and HTML5 Canvas. Your
        image never leaves your phone or computer.
      </p>

      <h2>What we stand for</h2>
      <ul>
        <li>
          <strong>Privacy by architecture:</strong> We do not maintain a photo database, require logins, or store biometric images on remote servers.
        </li>
        <li>
          <strong>Transparent, watermark-free exports:</strong> Core biometric sizing, background cleanup, and 4×6 print sheets are free to download with no
          surprise subscription traps.
        </li>
        <li>
          <strong>Clear official references:</strong> Every document preset displays its dimensions, head-height ratios, file-size limits, and date checked,
          along with reminders to confirm final rules with the issuing government agency.
        </li>
      </ul>

      <h2>How {SITE.name} stays free</h2>
      <p>
        To cover hosting, domain, and ongoing maintenance costs while keeping our core tools free, {SITE.name} may display advertising from third-party ad
        networks and include affiliate links to travel services (such as travel insurance, eSIM providers, or visa filing services). If you purchase through an
        affiliate link, we may earn a small commission at no extra cost to you. Commercial partnerships never influence how our tools process your files or rank
        specifications.
      </p>

      <h2>Corrections &amp; contact</h2>
      <p>
        Government photo specifications change over time. If you spot an outdated dimension or portal file limit, or have questions about {SITE.name}, write to
        us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </div>
  );
}
