import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Mesmo desenho do icon.svg, em PNG para o iOS. */
export default function AppleIcon() {
  const dot = (x: number, y: number, r: number, opacity: number) => (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: 999,
        background: "#e0322a",
        opacity,
      }}
    />
  );
  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: "#0f0d0c" }}>
        {dot(62, 118, 9, 0.45)}
        {dot(93, 84, 10, 0.7)}
        {dot(121, 59, 20, 1)}
      </div>
    ),
    size,
  );
}
