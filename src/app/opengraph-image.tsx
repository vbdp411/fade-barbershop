import { ImageResponse } from "next/og";

export const alt = "FADE Barbershop: sharp cuts, clean fades, zero wait";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const stripes = Array.from({ length: 16 }, (_, i) => i);

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#F4F1EA", color: "#16213E" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 72, flex: 1 }}>
          <div style={{ fontSize: 28, letterSpacing: 6, color: "#B3261E", fontWeight: 700 }}>BROOKLYN BARBERSHOP</div>
          <div style={{ fontSize: 180, fontWeight: 900, lineHeight: 1, marginTop: 16 }}>FADE</div>
          <div style={{ fontSize: 44, fontWeight: 700, marginTop: 24 }}>Sharp cuts. Clean fades. Zero wait.</div>
          <div
            style={{
              display: "flex",
              marginTop: 40,
              background: "#D7332A",
              color: "#fff",
              fontSize: 32,
              fontWeight: 700,
              padding: "16px 32px",
              border: "4px solid #16213E",
              boxShadow: "8px 8px 0 #16213E",
              alignSelf: "flex-start",
            }}
          >
            BOOK NOW
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 220, borderLeft: "8px solid #16213E", overflow: "hidden" }}>
          {stripes.map((i) => (
            <div
              key={i}
              style={{ height: 40, background: ["#D7332A", "#F4F1EA", "#16213E", "#F4F1EA"][i % 4] }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
