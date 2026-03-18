import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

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
          background: "#09090b",
          borderRadius: 8,
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 8,
            background:
              "linear-gradient(135deg, rgba(59,130,246,1) 0%, rgba(168,85,247,1) 55%, rgba(16,185,129,1) 100%)",
            boxShadow: "0 8px 20px rgba(0,0,0,0.55)",
          }}
        />
      </div>
    ),
    size,
  );
}

