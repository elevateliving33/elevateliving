import { MetaPixel } from "@/components/analytics/MetaPixel";
import { NotFoundContent } from "@/components/site/NotFoundContent";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { OfferStrip } from "@/components/site/ui";
import { SITE_OFFER_BAR } from "@/lib/site-content";

/** 404 for addresses that match no page, with the main site's header and footer. */
export default function NotFound() {
  return (
    <>
      <OfferStrip {...SITE_OFFER_BAR} />
      <SiteHeader />
      <main id="main" className="flex-1">
        <NotFoundContent />
      </main>
      <SiteFooter />
      <MetaPixel />
    </>
  );
}
