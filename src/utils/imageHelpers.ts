export async function resizeImageFileToDataUrl(
  file: File,
  maxDimension = 1280,
  quality = 0.85
): Promise<{ dataUrl: string; mimeType: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await loadAndResizeImageUrl(objectUrl, maxDimension, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function urlToCompressedDataUrl(
  url: string,
  maxDimension = 1280,
  quality = 0.85
): Promise<{ dataUrl: string; mimeType: string }> {
  return loadAndResizeImageUrl(url, maxDimension, quality);
}

function loadAndResizeImageUrl(
  src: string,
  maxDimension: number,
  quality: number
): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const { naturalWidth, naturalHeight } = img;
      const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight, 1));
      const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
      const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not initialize image canvas'));
        return;
      }
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const mimeType = 'image/jpeg';
      const dataUrl = canvas.toDataURL(mimeType, quality);
      resolve({ dataUrl, mimeType });
    };
    img.onerror = () => reject(new Error('Unable to load image for processing'));
    img.src = src;
  });
}
