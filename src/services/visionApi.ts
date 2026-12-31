import {SceneAnalysisResult} from '../types/vision';

const MAX_DIMENSION = 1024;

export function resizeImageSourceToJpeg(
  source: HTMLVideoElement | HTMLImageElement | ImageBitmap,
  sourceWidth: number,
  sourceHeight: number
): {dataUrl: string; base64: string; mimeType: string} {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(sourceWidth, sourceHeight));
  const targetW = Math.max(1, Math.round(sourceWidth * scale));
  const targetH = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image canvas.');
  }
  ctx.drawImage(source, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
  const base64 = dataUrl.split(',')[1] ?? '';
  return {dataUrl, base64, mimeType: 'image/jpeg'};
}

export async function fileToResizedJpeg(
  file: File
): Promise<{dataUrl: string; base64: string; mimeType: string}> {
  const bitmap = await createImageBitmap(file);
  try {
    return resizeImageSourceToJpeg(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

export async function analyzeSceneFrame(params: {
  imageBase64: string;
  mimeType: string;
  seasonHint: string;
}): Promise<SceneAnalysisResult> {
  const response = await fetch('/api/vision/analyze', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload && typeof payload.error === 'string'
        ? payload.error
        : `Scene analysis failed (${response.status}).`;
    throw new Error(message);
  }

  return payload as SceneAnalysisResult;
}
