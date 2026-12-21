import { LegalPage } from "@/components/site/LegalPage";
import { LEGAL } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/cancellation-policy");
}

export default function CancellationPolicyPage() {
  return <LegalPage doc={LEGAL.cancellation} eyebrow="For guests" lead="Refunds, rescheduling and changes for stays booked directly with us." />;
}
