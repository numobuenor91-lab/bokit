import { asset } from "@/lib/site";

export type FaceMetrics = {
  /** All coordinates in source-image pixels */
  crownY: number;
  chinY: number;
  eyeY: number;
  centerX: number;
  /** Eye-line tilt in degrees (positive = tilted clockwise) */
  tiltDeg: number;
};

type Landmarker = {
  detect: (img: ImageBitmap) => { faceLandmarks: { x: number; y: number }[][] };
};

let landmarkerPromise: Promise<Landmarker> | null = null;

async function getLandmarker(): Promise<Landmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(asset("/mediapipe/wasm"));
      return (await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: asset("/models/face_landmarker.task"), delegate: "CPU" },
        runningMode: "IMAGE",
        numFaces: 2,
      })) as unknown as Landmarker;
    })();
    landmarkerPromise.catch(() => {
      landmarkerPromise = null;
    });
  }
  return landmarkerPromise;
}

/**
 * Detects one face fully in the browser. The photo never leaves the device.
 * Crown height is estimated from facial landmarks, so treat checks as a practical guide.
 */
export async function detectFace(bitmap: ImageBitmap): Promise<FaceMetrics> {
  const landmarker = await getLandmarker();
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  let source: ImageBitmap = bitmap;
  if (scale < 1) {
    source = await createImageBitmap(bitmap, {
      resizeWidth: Math.round(bitmap.width * scale),
      resizeHeight: Math.round(bitmap.height * scale),
      resizeQuality: "high",
    });
  }
  const result = landmarker.detect(source);
  if (source !== bitmap) source.close();

  if (result.faceLandmarks.length === 0) throw new Error("No face found. Try a clearer, front-facing photo.");
  if (result.faceLandmarks.length > 1) throw new Error("More than one face found. Use a photo of one person.");

  const lm = result.faceLandmarks[0];
  const H = bitmap.height;
  const W = bitmap.width;
  const chin = lm[152].y * H;
  const foreheadTop = lm[10].y * H;
  // Chin-to-crown is ~1.3x chin-to-forehead-landmark in adult anthropometry.
  const crown = chin - (chin - foreheadTop) * 1.3;

  const hasIris = lm.length > 473;
  const leftEye = hasIris ? lm[468] : lm[33];
  const rightEye = hasIris ? lm[473] : lm[263];
  const eyeY = ((leftEye.y + rightEye.y) / 2) * H;
  const dx = (rightEye.x - leftEye.x) * W;
  const dy = (rightEye.y - leftEye.y) * H;
  const tiltDeg = Math.atan2(dy, dx) * (180 / Math.PI);

  const centerX = ((lm[234].x + lm[454].x) / 2) * W;
  return { crownY: crown, chinY: chin, eyeY, centerX, tiltDeg };
}
