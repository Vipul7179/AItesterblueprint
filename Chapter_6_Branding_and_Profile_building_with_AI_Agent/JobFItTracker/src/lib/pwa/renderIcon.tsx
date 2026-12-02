import { ImageResponse } from "next/og";

export function renderBrandPngIcon(size: number) {
  const radius = Math.round(size * 0.22);
  const border = Math.max(2, Math.round(size * 0.045));
  const spineWidth = Math.round(size * 0.22);
  const fontSize = Math.round(size * 0.375);

  return new ImageResponse(
    (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF7F2",
          borderRadius: `${radius}px`,
          border: `${border}px solid #D3C7B4`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${spineWidth}px`,
            height: `${size}px`,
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
            fontSize: `${fontSize}px`,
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
    {
      width: size,
      height: size,
    }
  );
}
