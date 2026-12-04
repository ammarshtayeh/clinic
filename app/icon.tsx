import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Teal medical cross + ECG pulse — matches NEXCLIN mark */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
          borderRadius: 7,
        }}
      >
        <svg width="26" height="26" viewBox="0 0 64 64">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2DE0EA" />
              <stop offset="45%" stopColor="#00C2CB" />
              <stop offset="100%" stopColor="#0A7A84" />
            </linearGradient>
          </defs>
          <path
            fill="url(#g)"
            d="M26 6h12c2.2 0 4 1.8 4 4v12h12c2.2 0 4 1.8 4 4v12c0 2.2-1.8 4-4 4H42v12c0 2.2-1.8 4-4 4H26c-2.2 0-4-1.8-4-4V42H10c-2.2 0-4-1.8-4-4V26c0-2.2 1.8-4 4-4h12V10c0-2.2 1.8-4 4-4z"
          />
          <polyline
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="12,32 22,32 26,22 32,42 38,28 42,32 52,32"
          />
        </svg>
      </div>
    ),
    { ...size },
  );
}
