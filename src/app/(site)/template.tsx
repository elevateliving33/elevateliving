import type { ReactNode } from "react";
import { RevealOnScroll } from "@/components/landing/RevealOnScroll";

/** Re-mounts on every navigation, so each new page's scroll reveals are set up. */
export default function SiteTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <RevealOnScroll />
    </>
  );
}
