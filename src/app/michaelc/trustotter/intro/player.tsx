"use client";

export function TrustOtterPlayer() {
  return (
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
  );
}
