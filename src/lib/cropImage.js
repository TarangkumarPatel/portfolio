function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', reject);
    img.setAttribute('crossOrigin', 'anonymous');
    img.src = src;
  });
}

// Cropped avatars are displayed at a few hundred CSS pixels, so 1200px on the
// longest side is plenty even for 3x displays. Without this cap, full-resolution
// camera photos produce multi-MB JPEGs that exceed Vercel's 4.5MB request limit (HTTP 413).
const MAX_OUTPUT_DIMENSION = 1200;

export async function getCroppedImageBlob(
  imageSrc,
  croppedAreaPixels,
  mimeType = 'image/jpeg',
  { maxDimension = MAX_OUTPUT_DIMENSION, quality = 0.85 } = {}
) {
  const image = await loadImage(imageSrc);
  const { x, y, width, height } = croppedAreaPixels;
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const outWidth = Math.max(1, Math.round(width * scale));
  const outHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(image, x, y, width, height, 0, 0, outWidth, outHeight);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas is empty'));
    }, mimeType, quality);
  });
}
