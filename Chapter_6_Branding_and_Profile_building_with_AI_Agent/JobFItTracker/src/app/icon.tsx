import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "64px",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF7F2",
          borderRadius: "14px",
          border: "3px solid #D3C7B4",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "14px",
            height: "64px",
            backgroundColor: "#4F6D58",
            marginRight: "auto",
          }}
        />
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px",
            fontWeight: 700,
            color: "#242220",
            fontFamily: "sans-serif",
            letterSpacing: "-0.04em",
          }}
        >
          JF
        </div>
      </div>
    ),
    { ...size }
  );
}
