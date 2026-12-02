import { ImageResponse } from "next/og";

export const alt = "JobFitTracker — Your Career Journal";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF7F2",
          backgroundImage:
            "linear-gradient(to bottom, transparent 39px, rgba(140, 98, 57, 0.08) 40px)",
          backgroundSize: "100% 40px",
          padding: "68px 80px",
          border: "18px solid #EFE9DF",
          color: "#242220",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              backgroundColor: "#FAF7F2",
              border: "3px solid #D3C7B4",
              display: "flex",
              alignItems: "center",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "56px",
                backgroundColor: "#4F6D58",
              }}
            />
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#242220",
                fontSize: "22px",
                fontWeight: 700,
                fontFamily: "sans-serif",
              }}
            >
              JF
            </div>
          </div>
          <div
            style={{
              fontSize: "26px",
              fontWeight: 600,
              color: "#4F6D58",
              letterSpacing: "-0.01em",
            }}
          >
            Personal Career Journal
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "#242220",
            }}
          >
            JobFitTracker
          </div>
          <div
            style={{
              fontSize: "34px",
              color: "#59544C",
              fontWeight: 400,
              letterSpacing: "-0.01em",
            }}
          >
            Track applications. Organize your career.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #E4DDD1",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#7A7367",
          }}
        >
          <span>Kanban Pipeline • Follow-ups • Interview Calendar • Analytics</span>
          <span style={{ color: "#4F6D58", fontWeight: 600 }}>
            Private & Organized
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
