"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CONTACT, LANDLORD_LINKS } from "@/lib/site-content";

interface Props {
  className?: string;
  /** Shown instead of the address itself. */
  children?: ReactNode;
}

const link = (email: string, { className, children }: Props) => (
  <a href={`mailto:${email}`} className={className}>
    {children ?? email}
  </a>
);

function ByPage(props: Props) {
  const pathname = usePathname();
  return link(LANDLORD_LINKS.some((l) => l.href === pathname) ? CONTACT.landlordEmail : CONTACT.email, props);
}

/** The shared header and footer show the partnerships address on landlord pages and the guest address elsewhere. */
export function SiteEmailLink(props: Props) {
  return (
    <Suspense fallback={link(CONTACT.email, props)}>
      <ByPage {...props} />
    </Suspense>
  );
}
