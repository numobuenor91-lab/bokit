"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PRESETS, getPreset, outputSize, type Preset } from "@/lib/presets";
import { detectFace, type FaceMetrics } from "@/lib/face";
import { removeBackground } from "@/lib/segment";
import { IconCamera, IconCheck, IconDownload, IconLock, IconPrint, IconWand } from "@/components/Icons";

type Props = {
  /** Initial preset slug */
  initialSlug: string;
  /** Show the document selector (generic page) */
  selectable?: boolean;
};

const PREVIEW_W = 520;
const BG_SWATCHES = [
  { hex: "#ffffff", label: "Pure white" },
  { hex: "#f2f2f2", label: "Light grey" },
  { hex: "#ececec", label: "Soft off-white" },
  { hex: "#eef3f8", label: "Pale blue" },
];

export default function PhotoMaker({ initialSlug, selectable = false }: Props) {
  const [slug, setSlug] = useState(initialSlug);
  const preset = (getPreset(slug) ?? PRESETS[0]) as Preset;
  const [outW, outH] = outputSize(preset);
  const aspect = outW / outH;

  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [cutout, setCutout] = useState<ImageBitmap | null>(null);
  const [removeBg, setRemoveBg] = useState(true);
  const [edgeTightness, setEdgeTightness] = useState(0.5);
  const [comparing, setComparing] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [angle, setAngle] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [bg, setBg] = useState(preset.bg);
  const [face, setFace] = useState<FaceMetrics | null>(null);

  const [busy, setBusy] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [message, setMessage] = useState<{ kind: "info" | "error" | "ok"; text: string } | null>(null);
  const [showGuides, setShowGuides] = useState(true);
  const [result, setResult] = useState<{ kb: number; ok: boolean; kind: "digital" | "sheet"; count?: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bitmapsRef = useRef<{ raw: ImageBitmap | null; cut: ImageBitmap | null }>({ raw: null, cut: null });

  // Clean up ImageBitmap GPU/CPU memory on unmount.
  useEffect(() => {
    return () => {
      bitmapsRef.current.raw?.close();
      bitmapsRef.current.cut?.close();
    };
  }, []);

  const baseH = useMemo(() => {
    if (!bitmap) return 1;
    return Math.min(bitmap.height, bitmap.width / aspect);
  }, [bitmap, aspect]);

  const cropH = baseH / zoom;
  const cropW = cropH * aspect;

  const resetFraming = useCallback((bm: ImageBitmap) => {
    setZoom(1);
    setAngle(0);
    setBrightness(100);
    setCenter({ x: bm.width / 2, y: bm.height / 2 });
  }, []);

  const autoAlign = useCallback(
    (f: FaceMetrics, bm: ImageBitmap, targetPreset: Preset) => {
      const [tw, th] = outputSize(targetPreset);
      const tAspect = tw / th;
      const headH = f.chinY - f.crownY;
      const headFrac = (targetPreset.headMin + targetPreset.headMax) / 2;
      const H = headH / headFrac;
      const base = Math.min(bm.height, bm.width / tAspect);
      const crownFrac = (1 - headFrac) * 0.35;
      setZoom(Math.min(4, Math.max(0.3, base / H)));
      setCenter({ x: f.centerX, y: f.crownY - crownFrac * H + H / 2 });
      const autoAngle = Math.abs(f.tiltDeg) <= 8 ? -Math.round(f.tiltDeg * 10) / 10 : 0;
      setAngle(Math.max(-6, Math.min(6, autoAngle)));
    },
    []
  );

  const handlePresetChange = useCallback(
    (nextSlug: string) => {
      const next = (getPreset(nextSlug) ?? PRESETS[0]) as Preset;
      setSlug(nextSlug);
      setBg(next.bg);
      setResult(null);
      if (bitmap) {
        if (face) autoAlign(face, bitmap, next);
        else resetFraming(bitmap);
      }
    },
    [bitmap, face, autoAlign, resetFraming]
  );

  const activeSource = removeBg && cutout && !comparing ? cutout : bitmap;

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, img: ImageBitmap | null) => {
      ctx.save();
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (!img) {
        ctx.restore();
        return;
      }
      ctx.imageSmoothingQuality = "high";
      ctx.translate(w / 2, h / 2);
      if (angle !== 0) ctx.rotate((angle * Math.PI) / 180);
      if (brightness !== 100 && !comparing) ctx.filter = `brightness(${brightness}%)`;
      const sx = w / cropW;
      const sy = h / cropH;
      ctx.drawImage(img, -center.x * sx, -center.y * sy, img.width * sx, img.height * sy);
      ctx.restore();
    },
    [bg, angle, brightness, comparing, cropW, cropH, center]
  );

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (ctx) draw(ctx, c.width, c.height, activeSource);
  }, [draw, activeSource]);

  async function loadFile(file: File) {
    setMessage(null);
    setResult(null);
    setFace(null);
    setComparing(false);
    if (!file.type.startsWith("image/") || /heic|heif/i.test(file.type)) {
      setMessage({
        kind: "error",
        text: "Please choose a JPG, PNG or WebP photo. On iPhone, set Camera > Formats > Most Compatible, or export as JPG.",
      });
      return;
    }

    try {
      const bm = await createImageBitmap(file, { imageOrientation: "from-image" });
      bitmapsRef.current.raw?.close();
      bitmapsRef.current.cut?.close();
      bitmapsRef.current = { raw: bm, cut: null };
      setBitmap(bm);
      setCutout(null);
      resetFraming(bm);

      let alignedOk = false;
      let faceMsg = "";
      setBusy("Detecting face & aligning...");
      try {
        const f = await detectFace(bm);
        setFace(f);
        autoAlign(f, bm, preset);
        alignedOk = true;
      } catch (e) {
        faceMsg = e instanceof Error ? e.message : "Auto-align unavailable.";
      }

      setBusy("Cleaning background locally...");
      let bgOk = false;
      try {
        const cut = await removeBackground(bm, edgeTightness);
        bitmapsRef.current.cut?.close();
        bitmapsRef.current.cut = cut;
        setCutout(cut);
        setRemoveBg(true);
        bgOk = true;
      } catch {
        setRemoveBg(false);
      } finally {
        setBusy(null);
      }

      if (alignedOk && bgOk) {
        setMessage({
          kind: "ok",
          text: "Aligned and background cleaned on your device. Drag or zoom if you want to fine-tune.",
        });
      } else if (alignedOk) {
        setMessage({
          kind: "ok",
          text: "Face aligned automatically. Background cleanup could not run on this browser—use a plain wall for best results.",
        });
      } else if (bgOk) {
        setMessage({
          kind: "info",
          text: `${faceMsg} Background was cleaned; drag and zoom your photo to line up with the oval guide.`,
        });
      } else {
        setMessage({
          kind: "info",
          text: `${faceMsg} Position your face manually inside the guides.`,
        });
      }
    } catch {
      setBusy(null);
      setMessage({ kind: "error", text: "That image could not be opened. Please try another photo." });
    }
  }

  async function rerunSegmentation(tightness: number) {
    if (!bitmap) return;
    setBusy("Refining cutout edges...");
    try {
      const cut = await removeBackground(bitmap, tightness);
      bitmapsRef.current.cut?.close();
      bitmapsRef.current.cut = cut;
      setCutout(cut);
      setRemoveBg(true);
      setResult(null);
    } catch {
      setMessage({ kind: "error", text: "Could not refine edges on this photo." });
    } finally {
      setBusy(null);
    }
  }

  // ---- Drag & wheel framing ----
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!bitmap) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, cx: center.x, cy: center.y };
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || !bitmap) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const k = cropW / rect.width;
    const rad = (-angle * Math.PI) / 180;
    const dx = (e.clientX - d.x) * k;
    const dy = (e.clientY - d.y) * k;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
    setCenter({ x: d.cx - rx, y: d.cy - ry });
    setResult(null);
  }
  function onPointerUp() {
    dragRef.current = null;
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) loadFile(f);
  }

  // ---- Compliance checks ----
  const checks = useMemo(() => {
    if (!bitmap) return null;
    const list: { ok: boolean; label: string }[] = [];
    if (face) {
      const headFrac = (face.chinY - face.crownY) / cropH;
      const offCenter = Math.abs(face.centerX - center.x) / cropW;
      const crownTop = (face.crownY - (center.y - cropH / 2)) / cropH;
      const chinBottom = (center.y + cropH / 2 - face.chinY) / cropH;
      const residualTilt = Math.abs(face.tiltDeg + angle);
      list.push(
        {
          ok: headFrac >= preset.headMin - 0.015 && headFrac <= preset.headMax + 0.015,
          label: `Head size ${Math.round(headFrac * 100)}% (target ${Math.round(preset.headMin * 100)}–${Math.round(
            preset.headMax * 100
          )}%)`,
        },
        { ok: offCenter < 0.045, label: "Face centered horizontally" },
        { ok: residualTilt <= 2.8, label: residualTilt <= 2.8 ? "Eyes & head level" : "Head tilted — adjust Straighten" },
        { ok: crownTop > 0.02 && chinBottom > 0.02, label: "Full head inside frame" }
      );
    }
    list.push({
      ok: Boolean(removeBg && cutout),
      label: removeBg && cutout ? `Solid ${preset.bgName} background applied` : "Using original photo background",
    });
    return list;
  }, [face, bitmap, cropH, cropW, center, angle, preset, removeBg, cutout]);

  // ---- Export ----
  function renderPhoto(): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext("2d")!;
    draw(ctx, outW, outH, removeBg && cutout ? cutout : bitmap);
    return c;
  }

  function toBlob(c: HTMLCanvasElement, q: number): Promise<Blob> {
    return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("export failed"))), "image/jpeg", q));
  }

  async function exportJpeg(c: HTMLCanvasElement): Promise<{ blob: Blob; ok: boolean }> {
    if (!preset.maxKB) return { blob: await toBlob(c, 0.95), ok: true };
    const limit = preset.maxKB * 1024;
    let lo = 0.42;
    let hi = 0.95;
    let best = await toBlob(c, hi);
    if (best.size <= limit) return { blob: best, ok: true };
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      const b = await toBlob(c, mid);
      if (b.size <= limit) {
        best = b;
        lo = mid;
      } else hi = mid;
    }
    const ok = best.size <= limit;
    if (!ok) best = await toBlob(c, 0.42);
    return { blob: best, ok: best.size <= limit };
  }

  function save(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

  async function downloadDigital() {
    if (!bitmap) return;
    setBusy("Preparing digital JPG...");
    try {
      const { blob, ok } = await exportJpeg(renderPhoto());
      const kb = Math.round(blob.size / 1024);
      setResult({ kb, ok, kind: "digital" });
      save(blob, `bokit-${preset.slug}-${outW}x${outH}.jpg`);
    } finally {
      setBusy(null);
    }
  }

  async function downloadSheet() {
    if (!bitmap) return;
    setBusy("Building 4x6 print sheet...");
    try {
      const photo = renderPhoto();
      const dpi = 300;
      const SW = 6 * dpi;
      const SH = 4 * dpi;
      const pw = Math.round((preset.widthMm / 25.4) * dpi);
      const ph = Math.round((preset.heightMm / 25.4) * dpi);
      const cols = Math.max(1, Math.floor(SW / pw));
      const rows = Math.max(1, Math.floor(SH / ph));
      const sheet = document.createElement("canvas");
      sheet.width = SW;
      sheet.height = SH;
      const ctx = sheet.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, SW, SH);
      const totalW = cols * pw;
      const totalH = rows * ph;
      const x0 = Math.round((SW - totalW) / 2);
      const y0 = Math.round((SH - totalH) / 2);
      ctx.imageSmoothingQuality = "high";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = x0 + c * pw;
          const y = y0 + r * ph;
          ctx.drawImage(photo, x, y, pw, ph);
          ctx.strokeStyle = "#b8b8b8";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, pw - 1, ph - 1);
        }
      }
      const blob = await toBlob(sheet, 0.95);
      const kb = Math.round(blob.size / 1024);
      save(blob, `bokit-${preset.slug}-4x6-print-sheet.jpg`);
      setResult({ kb, ok: true, kind: "sheet", count: cols * rows });
      setMessage({
        kind: "ok",
        text: `Print sheet ready with ${cols * rows} photos. Print at 100% scale ("Actual size") on 4 × 6 in photo paper and cut along the grey lines.`,
      });
    } finally {
      setBusy(null);
    }
  }

  const guide = useMemo(() => {
    const mid = (preset.headMin + preset.headMax) / 2;
    const crown = (1 - mid) * 0.35;
    const chin = crown + mid;
    return {
      chin: chin * 100,
      crownMin: (chin - preset.headMax) * 100,
      crownMax: (chin - preset.headMin) * 100,
      ovalTop: crown * 100,
      ovalH: mid * 100,
    };
  }, [preset]);

  return (
    <div className="maker" id="photo-maker">
      <div className="maker-controls">
        {selectable && (
          <label className="field">
            <span className="field-label">Document preset</span>
            <select id="document-select" value={slug} onChange={(e) => handlePresetChange(e.target.value)}>
              {PRESETS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.country} — {p.document} ({p.widthMm}×{p.heightMm} mm)
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="spec-pill-row" aria-label="Photo specification">
          <span className="spec-pill">
            {preset.widthMm} × {preset.heightMm} mm
          </span>
          <span className="spec-pill">
            {outW} × {outH} px
          </span>
          <span className="spec-pill">
            Head {Math.round(preset.headMin * 100)}–{Math.round(preset.headMax * 100)}%
          </span>
          {preset.maxKB && (
            <span className="spec-pill">
              Max {preset.maxKB >= 1000 ? `${preset.maxKB / 1000} MB` : `${preset.maxKB} KB`}
            </span>
          )}
        </div>

        <input
          ref={fileRef}
          id="photo-file"
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) loadFile(f);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          id="choose-photo"
          className="btn btn-primary btn-full"
          onClick={() => fileRef.current?.click()}
        >
          <IconCamera width={18} height={18} />
          {bitmap ? "Choose a different photo" : "Choose a photo"}
        </button>

        <div className="privacy-bar">
          <IconLock width={15} height={15} />
          <span>100% browser-local — your photo never leaves your device.</span>
        </div>

        {!bitmap && (
          <div className="empty-tips">
            <p className="field-label">For the cleanest result</p>
            <ul>
              <li>
                <IconCheck width={15} height={15} />
                <span>Face a window or bright light so there are no shadows on your face.</span>
              </li>
              <li>
                <IconCheck width={15} height={15} />
                <span>Keep your shoulders square, eyes open, and expression neutral.</span>
              </li>
              <li>
                <IconCheck width={15} height={15} />
                <span>Any background works — BOKIT removes it automatically to {preset.bgName}.</span>
              </li>
            </ul>
          </div>
        )}

        {bitmap && (
          <div className="studio-panel">
            <div className="toggle-row">
              <label className="switch-label">
                <input
                  id="toggle-bg"
                  type="checkbox"
                  checked={removeBg}
                  disabled={!cutout}
                  onChange={(e) => {
                    setRemoveBg(e.target.checked);
                    setResult(null);
                  }}
                />
                <span className="switch-track" aria-hidden />
                <span>
                  <IconWand width={15} height={15} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  AI background removal
                </span>
              </label>
              {cutout && (
                <button
                  type="button"
                  className="mini-btn"
                  onPointerDown={() => setComparing(true)}
                  onPointerUp={() => setComparing(false)}
                  onPointerLeave={() => setComparing(false)}
                >
                  Hold: original
                </button>
              )}
            </div>

            {removeBg && cutout && (
              <>
                <div className="field">
                  <span className="field-label">Background color ({preset.bgName} recommended)</span>
                  <div className="swatches">
                    {BG_SWATCHES.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        title={s.label}
                        aria-label={`Background ${s.label}`}
                        className={"swatch" + (bg === s.hex ? " active" : "")}
                        style={{ background: s.hex }}
                        onClick={() => {
                          setBg(s.hex);
                          setResult(null);
                        }}
                      />
                    ))}
                  </div>
                </div>

                <label className="field">
                  <div className="slider-head">
                    <span className="field-label">Edge cleanup</span>
                    <span className="slider-val">{Math.round(edgeTightness * 100)}%</span>
                  </div>
                  <input
                    id="edge-slider"
                    type="range"
                    min={0.15}
                    max={0.85}
                    step={0.05}
                    value={edgeTightness}
                    onChange={(e) => setEdgeTightness(parseFloat(e.target.value))}
                    onMouseUp={(e) => rerunSegmentation(parseFloat((e.target as HTMLInputElement).value))}
                    onTouchEnd={(e) => rerunSegmentation(parseFloat((e.target as HTMLInputElement).value))}
                  />
                </label>
              </>
            )}

            <label className="field">
              <div className="slider-head">
                <span className="field-label">Zoom</span>
                <span className="slider-val">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                id="zoom-slider"
                type="range"
                min={0.3}
                max={4}
                step={0.01}
                value={zoom}
                onChange={(e) => {
                  setZoom(parseFloat(e.target.value));
                  setResult(null);
                }}
              />
            </label>

            <div className="slider-pair">
              <label className="field">
                <div className="slider-head">
                  <span className="field-label">Straighten</span>
                  <span className="slider-val">{angle > 0 ? `+${angle}°` : `${angle}°`}</span>
                </div>
                <input
                  id="angle-slider"
                  type="range"
                  min={-8}
                  max={8}
                  step={0.5}
                  value={angle}
                  onChange={(e) => {
                    setAngle(parseFloat(e.target.value));
                    setResult(null);
                  }}
                />
              </label>

              <label className="field">
                <div className="slider-head">
                  <span className="field-label">Brightness</span>
                  <span className="slider-val">{brightness}%</span>
                </div>
                <input
                  id="brightness-slider"
                  type="range"
                  min={85}
                  max={120}
                  step={1}
                  value={brightness}
                  onChange={(e) => {
                    setBrightness(parseInt(e.target.value, 10));
                    setResult(null);
                  }}
                />
              </label>
            </div>

            <div className="tool-footer-row">
              <label className="check">
                <input type="checkbox" checked={showGuides} onChange={(e) => setShowGuides(e.target.checked)} />
                <span>Show guides</span>
              </label>
              <button
                type="button"
                className="mini-btn"
                disabled={!face}
                onClick={() => face && bitmap && autoAlign(face, bitmap, preset)}
              >
                Re-center face
              </button>
            </div>
          </div>
        )}

        {checks && (
          <div className="checks-box">
            <ul className="checks" aria-label="Compliance check">
              {checks.map((c) => (
                <li key={c.label} className={c.ok ? "ok" : "warn"}>
                  <span className="check-dot" aria-hidden>
                    {c.ok ? "✓" : "!"}
                  </span>
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
            <p className="muted tiny">Automated landmark estimate — verify final photo against official rules.</p>
          </div>
        )}

        {message && (
          <p className={"notice " + message.kind} role="status">
            {message.text}
          </p>
        )}
      </div>

      <div className="maker-stage">
        <div
          className={"frame" + (bitmap ? " has-image" : "") + (dragOver ? " drag-over" : "")}
          style={{ aspectRatio: `${outW} / ${outH}` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <canvas ref={canvasRef} width={PREVIEW_W} height={Math.round(PREVIEW_W / aspect)} aria-label="Photo preview" />
          {!bitmap && (
            <button type="button" className="empty" onClick={() => fileRef.current?.click()}>
              <span className="empty-icon" aria-hidden>
                <IconCamera width={28} height={28} />
              </span>
              <span className="empty-title">Drop or choose a portrait</span>
              <span className="muted small">JPG, PNG or WebP — auto-cropped &amp; background cleaned</span>
            </button>
          )}
          {bitmap && showGuides && !comparing && (
            <svg className="guides" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <rect x="0" y={guide.crownMin} width="100" height={guide.crownMax - guide.crownMin} className="g-zone" />
              <line x1="0" x2="100" y1={guide.chin} y2={guide.chin} className="g-line" />
              <ellipse
                cx="50"
                cy={guide.ovalTop + guide.ovalH / 2}
                rx={guide.ovalH * 0.3 * (outH / outW)}
                ry={guide.ovalH / 2}
                className="g-oval"
              />
              <line x1="50" x2="50" y1="0" y2="100" className="g-center" />
            </svg>
          )}
          {comparing && <div className="compare-pill">Original photo</div>}
          {busy && (
            <div className="busy" role="status" aria-live="polite">
              <div className="scan-line" aria-hidden />
              <span className="busy-chip">{busy}</span>
            </div>
          )}
        </div>

        <p className="muted small center">
          {bitmap
            ? "Drag the photo to reposition. Shaded band marks the ideal top-of-head zone."
            : `${preset.label} frame locked at ${preset.widthMm} × ${preset.heightMm} mm (${outW} × ${outH} px).`}
        </p>

        <div className="actions">
          <button
            type="button"
            id="download-digital"
            className="btn btn-primary"
            disabled={!bitmap || !!busy}
            onClick={downloadDigital}
          >
            <IconDownload width={18} height={18} />
            Download digital JPG
          </button>
          <button
            type="button"
            id="download-sheet"
            className="btn btn-secondary"
            disabled={!bitmap || !!busy}
            onClick={downloadSheet}
          >
            <IconPrint width={18} height={18} />
            Download 4×6 print sheet
          </button>
        </div>

        {result && (
          <p className={"notice " + (result.ok ? "ok" : "error")} role="status">
            {result.kind === "sheet"
              ? `Saved 4×6 sheet (${result.count} photos, ${result.kb} KB).`
              : result.ok
              ? `Saved digital JPG: ${outW}×${outH} px, ${result.kb} KB${preset.maxKB ? ` (limit ${preset.maxKB} KB)` : ""}.`
              : `File is ${result.kb} KB, above the ${preset.maxKB} KB limit. Try zooming out slightly.`}
          </p>
        )}
      </div>
    </div>
  );
}
