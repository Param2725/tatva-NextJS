import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { socialImageSize } from "@/lib/seo";
import { site } from "@/lib/site";

// Each path is written out in full, so builds package only these three files.
const readAssets = () =>
  Promise.all([
    readFile(join(process.cwd(), "src/assets/logo-white.png")),
    readFile(join(process.cwd(), "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff")),
    readFile(join(process.cwd(), "node_modules/@fontsource/inter/files/inter-latin-700-normal.woff")),
  ]);

/** Draws the picture shown when a page is shared on WhatsApp, Facebook, LinkedIn or X. */
export async function socialImage(title: string) {
  const [logo, medium, bold] = await readAssets();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        color: "white",
        fontFamily: "Inter",
        backgroundImage: "linear-gradient(135deg, #03045e 0%, #023e8a 50%, #0077b6 100%)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn into a picture, not a page */}
      <img src={`data:image/png;base64,${logo.toString("base64")}`} width={289} height={90} alt="" />
      <div style={{ display: "flex", fontSize: title.length > 60 ? 58 : 72, fontWeight: 700, lineHeight: 1.15, letterSpacing: -1 }}>
        {title}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 500 }}>
        <span style={{ color: "#48cae4" }}>{`Ahmedabad, since ${site.foundedYear}`}</span>
        <span>{site.phone.display}</span>
      </div>
    </div>,
    {
      ...socialImageSize,
      fonts: [
        { name: "Inter", data: medium, weight: 500 },
        { name: "Inter", data: bold, weight: 700 },
      ],
    },
  );
}
