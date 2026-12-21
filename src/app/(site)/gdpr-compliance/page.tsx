import { LegalPage } from "@/components/site/LegalPage";
import { LEGAL } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/gdpr-compliance");
}

export default function GdprPage() {
  return <LegalPage doc={LEGAL.gdpr} eyebrow="Your data" lead="How we keep the information of our guests, partners and employees safe." />;
}
