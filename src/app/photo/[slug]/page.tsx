import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PhotoMaker from "@/components/PhotoMaker";
import { IconArrow } from "@/components/Icons";
import { PRESETS, getPreset, outputSize } from "@/lib/presets";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRESETS.map((p) => ({ slug: p.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getPreset(slug);
  if (!p) return {};
  const [w, h] = outputSize(p);
  return {
    title: `${p.label} Photo Maker: ${p.widthMm}×${p.heightMm} mm (${w}×${h} px), Free`,
    description: `Make a ${p.country} ${p.document.toLowerCase()} photo online for free with ${SITE.name}. ${p.widthMm}×${p.heightMm} mm, ${w}×${h} px, ${p.bgName} background${
      p.maxKB ? `, under ${p.maxKB} KB` : ""
    }. Auto-align, AI background cleanup, JPG or 4×6 print sheet. Nothing uploaded.`,
    alternates: { canonical: `${SITE.url}/photo/${p.slug}/` },
  };
}

export default async function PresetPage({ params }: Params) {
  const { slug } = await params;
  const p = getPreset(slug);
  if (!p) notFound();
  const [w, h] = outputSize(p);
  const related = PRESETS.filter((x) => x.slug !== p.slug && (x.country === p.country || x.widthMm === p.widthMm)).slice(0, 6);

  const faqs = [
    {
      q: `What size is a ${p.label} photo?`,
      a: `${p.widthMm} × ${p.heightMm} mm, exported at ${w} × ${h} pixels for digital upload. The head should cover roughly ${Math.round(
        p.headMin * 100
      )}–${Math.round(p.headMax * 100)}% of the photo height.`,
    },
    {
      q: "Can BOKIT remove my photo's background automatically?",
      a: `Yes. ${SITE.name} runs on-device AI segmentation right inside your browser to replace cluttered backgrounds with a clean ${p.bgName} backdrop — with zero image upload.`,
    },
    {
      q: p.maxKB ? `How do I keep the file under ${p.maxKB} KB?` : "How do I get the right file size?",
      a: p.maxKB
        ? `${SITE.name} automatically tunes JPEG compression so your photo stays under ${p.maxKB} KB while preserving the exact ${w} × ${h} pixel dimensions.`
        : `${SITE.name} exports a crisp, high-quality JPG at the exact pixel dimensions required for ${p.label}.`,
    },
    {
      q: "Is my face photo uploaded to any server?",
      a: "Never. Face landmark alignment, background removal, cropping, and 4×6 sheet layout run entirely in your browser on your own device.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: `${SITE.name} ${p.label} Photo Maker`,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any (web browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        url: `${SITE.url}/photo/${p.slug}/`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="page-head">
        <div className="wrap">
          <p className="crumbs">
            <Link href="/">Home</Link> / <Link href="/passport-photo/">Photo Studio</Link> / {p.label}
          </p>
          <h1>
            {p.label} photo maker ({p.widthMm}×{p.heightMm} mm)
          </h1>
          <p className="muted">
            Free, watermark-free, and private. Auto-align and clean the background for your {p.country} {p.document.toLowerCase()} photo in seconds.
          </p>
        </div>
      </section>

      <section className="wrap">
        <PhotoMaker initialSlug={p.slug} />
      </section>

      <section className="section">
        <div className="wrap two-col">
          <div>
            <h2>{p.label} photo specifications</h2>
            <table className="spec-table">
              <tbody>
                <tr>
                  <th>Document</th>
                  <td>
                    {p.country} — {p.document}
                  </td>
                </tr>
                <tr>
                  <th>Print dimensions</th>
                  <td>
                    {p.widthMm} × {p.heightMm} mm
                  </td>
                </tr>
                <tr>
                  <th>Digital dimensions</th>
                  <td>
                    {w} × {h} pixels
                  </td>
                </tr>
                <tr>
                  <th>Head height ratio</th>
                  <td>
                    {Math.round(p.headMin * 100)}–{Math.round(p.headMax * 100)}% of photo height
                  </td>
                </tr>
                <tr>
                  <th>Background</th>
                  <td>{p.bgName}</td>
                </tr>
                <tr>
                  <th>Maximum file size</th>
                  <td>{p.maxKB ? `Under ${p.maxKB >= 1000 ? `${p.maxKB / 1000} MB` : `${p.maxKB} KB`}` : "No strict limit stated"}</td>
                </tr>
                <tr>
                  <th>Spec checked</th>
                  <td>{SITE.updated}</td>
                </tr>
              </tbody>
            </table>
            <p className="muted small" style={{ marginTop: "0.8rem" }}>
              Based on published guidance. Requirements can change without notice — confirm with the issuing authority
              {p.officialUrl ? (
                <>
                  {" "}
                  (<a href={p.officialUrl} rel="noopener noreferrer" target="_blank">official portal guidance</a>)
                </>
              ) : null}
              .
            </p>
          </div>
          <div className="prose">
            <h2>Tips to avoid photo rejection</h2>
            <ul>
              {p.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="narrow">
          <h2>Frequently asked questions</h2>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="wrap">
            <h2>Related photo presets</h2>
            <div className="grid">
              {related.map((r) => (
                <Link key={r.slug} href={`/photo/${r.slug}/`} className="doc-link">
                  <div className="doc-top">
                    <span className="stamp-code" aria-hidden>
                      {r.code}
                    </span>
                    <span className="doc-dim">
                      {r.widthMm}×{r.heightMm} mm
                    </span>
                  </div>
                  <strong>{r.label}</strong>
                  <span className="doc-sub">
                    {r.country} · {r.document}
                  </span>
                  <span className="doc-go" aria-hidden>
                    Open studio <IconArrow width={14} height={14} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
