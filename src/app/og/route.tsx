import { ImageResponse } from "next/og";
import { getSettings } from "@/sanity/fetch";

export const revalidate = 86400;

/** Generated share image, used when no share image is uploaded in Studio. 1200 × 630. */
export async function GET() {
  const s = await getSettings();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "radial-gradient(circle at 85% 15%, #1b2a4a 0%, #0a0c12 60%)",
          color: "#f1efea",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 30 }}>
          <div style={{ display: "flex", fontWeight: 800, fontSize: 40 }}>
            {s.logoText}
            <span style={{ color: "#9cc4ff" }}>.</span>
          </div>
          <div style={{ display: "flex", color: "#9cc4ff", letterSpacing: 4, textTransform: "uppercase", fontSize: 22 }}>
            {s.availability}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 108, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4 }}>
          {s.heroLines.map((l, i) => (
            <div key={i} style={{ display: "flex" }}>
              {l}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#959bad" }}>
          {s.name} · Web developer in {s.location}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
