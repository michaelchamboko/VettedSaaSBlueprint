import type { Metadata } from "next";
import { TrustOtterPlayer } from "./player";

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
      <TrustOtterPlayer />
    </main>
  );
}
