import { connectDb } from "@/lib/db";
import { MediaModel } from "@/models/Media";

/** Pictures uploaded in the admin. One never changes, so browsers may keep it for good. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const id = (await params).file.match(/^([0-9a-f]{32})\.webp$/)?.[1];
  if (id && process.env.MONGODB_URI) {
    await connectDb();
    const picture = await MediaModel.findById(id, "data").lean();
    if (picture) {
      // `lean` returns the database's own binary type.
      const data = picture.data as unknown as { buffer: Uint8Array<ArrayBuffer> };
      return new Response(new Uint8Array(data.buffer), {
        headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
      });
    }
  }
  return new Response("Not found", { status: 404 });
}
