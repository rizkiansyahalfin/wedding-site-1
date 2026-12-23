import { ImageResponse } from "next/og";
import { weddingConfig } from "@/config/wedding";

export const alt = `${weddingConfig.siteTitle} — ${weddingConfig.event.dateLabel}`;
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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(145deg, #3D1B27 0%, #5B2B3C 48%, #421E2B 100%)",
          color: "#FFFFFF",
          position: "relative",
          padding: "48px 64px",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Outer gold frame */}
        <div
          style={{
            position: "absolute",
            inset: "24px",
            border: "2px solid rgba(230, 190, 112, 0.45)",
            borderRadius: "24px",
            display: "flex",
          }}
        />
        {/* Inner delicate frame */}
        <div
          style={{
            position: "absolute",
            inset: "34px",
            border: "1px solid rgba(230, 190, 112, 0.22)",
            borderRadius: "18px",
            display: "flex",
          }}
        />

        {/* Monogram Crest */}
        <div
          style={{
            width: "112px",
            height: "112px",
            borderRadius: "9999px",
            border: "2px solid #E6BE70",
            backgroundColor: "rgba(61, 27, 39, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "38px",
            letterSpacing: "4px",
            color: "#F5D68E",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
          }}
        >
          {weddingConfig.bride.initial} &amp; {weddingConfig.groom.initial}
        </div>

        {/* Cover Label */}
        <div
          style={{
            marginTop: "28px",
            fontSize: "20px",
            letterSpacing: "8px",
            textTransform: "uppercase",
            color: "rgba(255, 255, 255, 0.86)",
            fontFamily: "sans-serif",
            display: "flex",
          }}
        >
          {weddingConfig.coverLabel}
        </div>

        {/* Couple Names */}
        <div
          style={{
            marginTop: "12px",
            fontSize: "84px",
            fontWeight: 700,
            fontStyle: "italic",
            color: "#F5D68E",
            lineHeight: 1.08,
            display: "flex",
          }}
        >
          {weddingConfig.headlineNames}
        </div>

        {/* Parent Subtitle */}
        {weddingConfig.bride.parentText ? (
          <div
            style={{
              marginTop: "14px",
              fontSize: "24px",
              fontStyle: "italic",
              color: "rgba(255, 255, 255, 0.9)",
              display: "flex",
            }}
          >
            {weddingConfig.bride.parentText}
          </div>
        ) : null}

        {/* Divider */}
        <div
          style={{
            marginTop: "26px",
            width: "220px",
            height: "2px",
            background:
              "linear-gradient(90deg, rgba(230,190,112,0) 0%, rgba(230,190,112,0.85) 50%, rgba(230,190,112,0) 100%)",
            display: "flex",
          }}
        />

        {/* Date & Venue Pill */}
        <div
          style={{
            marginTop: "24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              fontSize: "24px",
              fontWeight: 600,
              letterSpacing: "1px",
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            {weddingConfig.event.dateLabel} • {weddingConfig.event.timeLabel}
          </div>
          <div
            style={{
              fontSize: "20px",
              color: "rgba(245, 214, 142, 0.92)",
              display: "flex",
            }}
          >
            {weddingConfig.event.venueAddress}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
