import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TrustOtter Introduction",
  description: "TrustOtter introduction video.",
  alternates: { canonical: "/michaelc/trustotter/intro" },
  robots: { index: false, follow: false },
};

export default function TrustOtterIntroPage() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        margin: 0,
        padding: "clamp(0.75rem, 2vw, 1.5rem)",
        display: "grid",
        placeItems: "center",
        background: "#0b0d10",
        color: "#f4f6f8",
      }}
    >
      <video
        controls
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        playsInline
        preload="metadata"
        onContextMenu={(event) => event.preventDefault()}
        style={{
          width: "min(100%, 1100px)",
          maxHeight: "calc(100dvh - 2rem)",
          height: "auto",
          display: "block",
          background: "#000",
          borderRadius: "0.5rem",
        }}
        src="/michaelc/trustotter/intro.mp4"
      >
        Your browser does not support the video tag.
      </video>
    </main>
  );
}
