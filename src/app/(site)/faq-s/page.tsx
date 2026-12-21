import { Faq } from "@/components/landing/Faq";
import { ContactCard, PageBand } from "@/components/site/sections";
import { WRAP } from "@/components/site/ui";
import { GUARANTEED_RENT_FAQS, GUEST_FAQS, LANDLORD_FAQS } from "@/content/faqs";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/faq-s");
}

const GROUPS = [
  { id: "guests", title: "Staying with us", items: GUEST_FAQS },
  { id: "management", title: "Management & co-hosting", items: LANDLORD_FAQS },
  { id: "guaranteed-rent", title: "Guaranteed rent", items: GUARANTEED_RENT_FAQS },
];

function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) => g.items).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default function FaqPage() {
  return (
    <>
      <PageBand id="page-title" eyebrow="FAQs" title="Frequently asked questions" lead="For guests and for landlords. Can't see your question? Just ask.">
        <nav aria-label="FAQ topics" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-white ring-1 ring-white/25 transition hover:bg-white hover:text-navy-950">
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageBand>
      <div className="bg-ivory py-12 lg:py-16">
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-16`}>
          <div className="space-y-14">
            {GROUPS.map((g) => (
              <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-[calc(var(--header-h)+1.5rem)]">
                <h2 id={`${g.id}-title`} className="text-heading text-navy-950">
                  {g.title}
                </h2>
                <div className="mt-4">
                  <Faq items={g.items} />
                </div>
              </section>
            ))}
          </div>
          <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
            <ContactCard />
          </aside>
        </div>
      </div>
      <JsonLd />
    </>
  );
}
