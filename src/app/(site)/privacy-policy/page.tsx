import { LegalPage } from "@/components/site/LegalPage";
import { LEGAL } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/privacy-policy");
}

export default function PrivacyPolicyPage() {
  return <LegalPage doc={LEGAL.privacy} eyebrow="Your data" lead="How we collect, use, store and protect your personal information." />;
}
