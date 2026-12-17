"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PRESETS, type Region } from "@/lib/presets";
import { IconArrow } from "@/components/Icons";

const REGIONS: ("All" | Region)[] = ["All", "Americas", "Europe", "Asia & Middle East", "Africa", "Oceania & Global"];

export default function DocumentBrowser() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<"All" | Region>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRESETS.filter((p) => {
      if (region !== "All" && p.region !== region) return false;
      if (!q) return true;
      return `${p.label} ${p.country} ${p.document} ${p.code} ${p.widthMm}x${p.heightMm}`.toLowerCase().includes(q);
    });
  }, [query, region]);

  return (
    <div className="doc-browser">
      <div className="browser-bar">
        <label className="search-wrap">
          <span className="sr-only">Search countries or documents</span>
          <input
            id="doc-search"
            type="search"
            placeholder="Search country, visa, or size (e.g. UK, DS-160, Ghana, 35x45)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="region-tabs" role="tablist" aria-label="Filter by region">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={region === r}
              className={"region-tab" + (region === r ? " active" : "")}
              onClick={() => setRegion(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="muted" style={{ padding: "1.2rem 0" }}>
          No matching document found. Try the{" "}
          <Link href="/photo/icao-35x45/">standard 35×45 mm ICAO preset</Link>.
        </p>
      ) : (
        <div className="grid">
          {filtered.map((p, i) => (
            <Link
              key={p.slug}
              href={`/photo/${p.slug}/`}
              className="doc-link"
              style={{ animationDelay: `${Math.min(i * 22, 260)}ms` }}
            >
              <div className="doc-top">
                <span className="stamp-code" aria-hidden>
                  {p.code}
                </span>
                <span className="doc-dim">
                  {p.widthMm}×{p.heightMm} mm
                </span>
              </div>
              <strong>{p.label}</strong>
              <span className="doc-sub">
                {p.country} · {p.document}
              </span>
              <span className="doc-go" aria-hidden>
                Open studio <IconArrow width={14} height={14} />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
