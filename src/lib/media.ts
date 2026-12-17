import "server-only";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { connectDb } from "@/lib/db";
import { picturesIn, pictureId, type Picture } from "@/lib/post-body";
import { MediaModel } from "@/models/Media";
import { PostModel } from "@/models/Post";

const maxWidth = 1600;
const maxHeight = 2400;
const formats = ["jpeg", "png", "webp", "gif", "avif", "heif"];

/** Resizes a picture, converts it to WebP and stores it. Returns null if the file is not a picture. */
export async function savePicture(file: Uint8Array): Promise<Omit<Picture, "alt"> | null> {
  const picture = await (async () => {
    const image = sharp(file, { limitInputPixels: 60_000_000 });
    const { format } = await image.metadata();
    if (!formats.includes(format)) return null;
    return image
      .rotate() // Turns phone photos the right way up. Location details are dropped.
      .resize({ width: maxWidth, height: maxHeight, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  })().catch(() => null);
  if (!picture) return null;

  const id = randomBytes(16).toString("hex");
  const { width, height } = picture.info;
  await connectDb();
  await MediaModel.create({ _id: id, data: picture.data, width, height });
  return { src: `/media/${id}.webp`, width, height };
}

/**
 * Deletes pictures that no post uses. Recent ones stay, because someone may
 * still be writing the post they belong to.
 */
export async function removeUnusedPictures() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const posts = await PostModel.find({}, { cover: 1, body: 1 }).lean();
  const used = posts.flatMap(({ cover, body }) => [...(cover ? [cover] : []), ...picturesIn(body)]);
  await MediaModel.deleteMany({
    _id: { $nin: used.flatMap(({ src }) => pictureId(src) ?? []) },
    createdAt: { $lt: weekAgo },
  });
}
