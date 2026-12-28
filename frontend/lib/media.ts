// Upload rules, used by the browser before sending and by the server again.
// Gemini takes 20 MB per request and base64 adds a third.
// shortcut: inline upload only; use the Gemini Files API when longer videos are needed.
export const MAX_BYTES = 14 * 1024 * 1024;

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"];
export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

export function mediaProblem(files: { type: string; size: number }[]) {
  if (!files.length) return "Choose an image or a video.";
  const videos = files.filter((f) => VIDEO_TYPES.includes(f.type)).length;
  const images = files.filter((f) => IMAGE_TYPES.includes(f.type)).length;
  if (videos + images !== files.length) return "Use PNG, JPG, WebP or HEIC images, or an MP4, MOV or WebM video.";
  if (videos && files.length > 1) return "Check one video on its own.";
  if (images > 10) return "Choose up to 10 images.";
  if (files.reduce((sum, f) => sum + f.size, 0) > MAX_BYTES) return "The files are over 14 MB together. Export a smaller copy.";
  return null;
}
