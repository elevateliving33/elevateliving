import type { ReactNode } from "react";
import { AttributionCapture } from "@/components/analytics/AttributionCapture";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { OfferStrip } from "@/components/site/ui";
import { SITE_OFFER_BAR } from "@/lib/site-content";

/** Main website chrome: offer strip, header and footer around every page. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <OfferStrip {...SITE_OFFER_BAR} />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <MetaPixel />
      <AttributionCapture />
    </>
  );
}
