"use client";

import React, { useEffect } from "react";
import { RotateCcw, Wrench } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      "[JobFitTracker Global Error]",
      error.digest ? `digest=${error.digest}` : error.name
    );
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#faf7f2",
          color: "#242220",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "520px",
            backgroundColor: "#fffdf9",
            border: "1px solid #e4ddd1",
            borderRadius: "16px",
            padding: "36px 28px",
            textAlign: "center",
            boxShadow: "0 6px 18px rgba(36, 34, 32, 0.05)",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 12px",
              borderRadius: "9999px",
              border: "1px solid #e4ddd1",
              backgroundColor: "#faf7f2",
              color: "#be6650",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            <Wrench size={14} />
            <span>Temporary Hiccup</span>
          </div>

          <div
            style={{
              marginTop: "14px",
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1,
              color: "#876038",
            }}
          >
            500
          </div>

          <h1 style={{ marginTop: "16px", fontSize: "24px", fontWeight: 600 }}>
            Something went wrong!
          </h1>

          <p
            style={{
              marginTop: "10px",
              fontSize: "15px",
              lineHeight: 1.6,
              color: "#59544c",
            }}
          >
            We encountered an unexpected issue. Your career journey is important
            to us. Please try again.
          </p>

          <div
            style={{
              marginTop: "24px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#4f6d58",
                color: "#ffffff",
                border: "none",
                borderRadius: "12px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <RotateCcw size={16} />
              <span>Try Again</span>
            </button>

            <a
              href="/dashboard"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#faf7f2",
                color: "#242220",
                border: "1px solid #d3c7b4",
                borderRadius: "12px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
