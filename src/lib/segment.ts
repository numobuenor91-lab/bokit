import { asset } from "@/lib/site";

type Segmenter = {
  segment: (img: ImageBitmap) => {
    confidenceMasks?: { width: number; height: number; getAsFloat32Array: () => Float32Array; close: () => void }[];
    close?: () => void;
  };
  getLabels?: () => string[];
};

let segmenterPromise: Promise<Segmenter> | null = null;

async function getSegmenter(): Promise<Segmenter> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { ImageSegmenter, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(asset("/mediapipe/wasm"));
      return (await ImageSegmenter.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: asset("/models/selfie_segmenter.tflite"), delegate: "CPU" },
        runningMode: "IMAGE",
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      })) as unknown as Segmenter;
    })();
    segmenterPromise.catch(() => {
      segmenterPromise = null;
    });
  }
  return segmenterPromise;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Removes the background 100% locally inside the browser using MediaPipe's
 * Selfie Segmenter model and returns a transparent-background ImageBitmap.
 */
export async function removeBackground(bitmap: ImageBitmap, edgeTightness = 0.5): Promise<ImageBitmap> {
  const segmenter = await getSegmenter();

  // Work at a fast, clean resolution (max 1024px) for segmentation inference.
  const maxSide = 1024;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const sw = Math.round(bitmap.width * scale);
  const sh = Math.round(bitmap.height * scale);

  let source: ImageBitmap = bitmap;
  if (scale < 1) {
    source = await createImageBitmap(bitmap, {
      resizeWidth: sw,
      resizeHeight: sh,
      resizeQuality: "high",
    });
  }

  const res = segmenter.segment(source);
  if (source !== bitmap) source.close();

  const masks = res.confidenceMasks;
  if (!masks || masks.length === 0) {
    res.close?.();
    throw new Error("Could not separate background from portrait.");
  }

  // Pick foreground (person) mask safely.
  let chosen = masks[0];
  if (masks.length > 1) {
    const labels = segmenter.getLabels?.() ?? [];
    const personIdx = labels.findIndex((l) => /person|selfie|foreground/i.test(l));
    chosen = masks[personIdx >= 0 ? personIdx : 1];
  }

  const mw = chosen.width;
  const mh = chosen.height;
  const raw = chosen.getAsFloat32Array();

  // Sanity-check orientation: top corners should be background (lower score than center).
  const cornerScore =
    (raw[0] + raw[mw - 1] + raw[Math.min(mw - 1, 2) + mw * 2] + raw[Math.max(0, mw - 3) + mw * 2]) / 4;
  const cx = Math.floor(mw / 2);
  const cy = Math.floor(mh * 0.55);
  const centerScore = raw[cy * mw + cx];
  const invert = cornerScore > centerScore;

  // Build soft-feathered alpha mask canvas.
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = mw;
  maskCanvas.height = mh;
  const mctx = maskCanvas.getContext("2d")!;
  const maskImg = mctx.createImageData(mw, mh);
  const d = maskImg.data;

  // edgeTightness in [0..1] controls how aggressively faint edge halo is trimmed.
  const low = 0.2 + edgeTightness * 0.25;
  const high = Math.min(0.95, low + 0.38);

  for (let i = 0; i < raw.length; i++) {
    const p = invert ? 1 - raw[i] : raw[i];
    const alpha = Math.round(smoothstep(low, high, p) * 255);
    const o = i * 4;
    d[o] = 255;
    d[o + 1] = 255;
    d[o + 2] = 255;
    d[o + 3] = alpha;
  }
  mctx.putImageData(maskImg, 0, 0);

  // Release native MediaPipe mask memory.
  for (const m of masks) m.close();
  res.close?.();

  // Composite original full-res portrait through lightly feathered mask.
  const out = document.createElement("canvas");
  out.width = bitmap.width;
  out.height = bitmap.height;
  const octx = out.getContext("2d")!;
  octx.imageSmoothingQuality = "high";

  // Draw feathered alpha mask scaled smoothly to full resolution.
  const featherPx = Math.max(0.8, Math.min(2.2, bitmap.width / 600));
  octx.save();
  octx.filter = `blur(${featherPx.toFixed(1)}px)`;
  octx.drawImage(maskCanvas, 0, 0, out.width, out.height);
  octx.restore();

  // Keep only portrait pixels inside the alpha mask.
  octx.globalCompositeOperation = "source-in";
  octx.drawImage(bitmap, 0, 0, out.width, out.height);
  octx.globalCompositeOperation = "source-over";

  return createImageBitmap(out);
}
