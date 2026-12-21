import { LegalPage } from "@/components/site/LegalPage";
import { LEGAL } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/booking-terms-and-conditions");
}

export default function BookingTermsPage() {
  return <LegalPage doc={LEGAL.booking} eyebrow="For guests" lead="The terms that apply when you book a stay with us. Please read them before you book." />;
}
