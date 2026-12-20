import { canOpen } from "@/lib/admin/access";
import { getAdmin } from "@/lib/admin/auth";
import { savePicture } from "@/lib/media";

// Some hosts refuse larger requests. The editor shrinks big photos before sending them.
const maxBytes = 4_000_000;

const refuse = (status: number, message: string) => Response.json({ message }, { status });

/** Stores a picture for a blog post. The request body is the file itself. */
export async function POST(request: Request) {
  try {
    // Browsers name the site a request comes from. Other sites may not upload here.
    const from = request.headers.get("sec-fetch-site");
    if (from && from !== "same-origin") return refuse(403, "This request was refused.");
    const admin = await getAdmin();
    if (!admin) return refuse(401, "You are signed out. Sign in again in another tab, then try again.");
    if (!canOpen(admin, "blogs")) return refuse(403, "Your account may not add pictures to blogs.");
    if (Number(request.headers.get("content-length")) > maxBytes) return refuse(413, "This picture is too large.");

    const file = new Uint8Array(await request.arrayBuffer());
    const picture = file.length <= maxBytes ? await savePicture(file) : null;
    return picture ? Response.json(picture) : refuse(422, "This file could not be read. Use a JPG, PNG or WebP picture.");
  } catch (error) {
    console.error("Picture upload failed:", error);
    return refuse(500, "The picture was not saved because of a fault on the server. Try again in a moment.");
  }
}
