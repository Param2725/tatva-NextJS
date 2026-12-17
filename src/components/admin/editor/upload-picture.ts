import type { Picture } from "@/lib/post-body";

export const pictureTypes = "image/jpeg,image/png,image/webp,image/avif,image/gif";

/** Larger files are made smaller first, because some hosts refuse big uploads. */
const maxBytes = 3_000_000;
const maxSide = 2400;

async function shrink(file: File): Promise<Blob> {
  if (file.size <= maxBytes) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return file;
  // JPEG has no transparency, so clear areas become white instead of black.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.9));
}

/** Stores a picture and returns it without a description, or a message saying what went wrong. */
export async function uploadPicture(file: File): Promise<{ picture: Picture } | { message: string }> {
  if (!file.type.startsWith("image/")) return { message: "This file is not a picture. Use JPG, PNG or WebP." };
  const body = await shrink(file).catch(() => file);
  try {
    const response = await fetch("/admin/pictures", { method: "POST", body });
    const result = (await response.json().catch(() => ({}))) as Partial<Picture> & { message?: string };
    const { src, width, height } = result;
    if (response.ok && src && width && height) return { picture: { src, alt: "", width, height } };
    return { message: result.message ?? "The picture was not saved. Try a smaller one." };
  } catch {
    return { message: "The picture was not saved. Check your internet connection, then try again." };
  }
}
