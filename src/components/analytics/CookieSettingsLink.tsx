"use client";

import { openConsentSettings } from "@/lib/consent";
import { PIXEL_ID } from "@/lib/pixel";

/** Footer link to change cookie choices (only when the Pixel is configured). */
export function CookieSettingsLink() {
  if (!PIXEL_ID) return null;
  return (
    <li>
      <button type="button" onClick={openConsentSettings} className="hover:text-white">
        Cookie settings
      </button>
    </li>
  );
}
