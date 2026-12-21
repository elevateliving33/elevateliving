# Switching the Zaps from Fillout to the new form

The new landlord form replaces Fillout. Your two Zaps keep doing exactly what they do today (create the Dubsado project and post to Slack). Only the **trigger** changes: from "Fillout → New submission" to "Webhooks by Zapier → Catch Hook".

| Zap | What triggers it now | Env var on the new site |
| --- | --- | --- |
| Zap 1: Website enquiry | A landlord submits the form on the landing page (`/onboarding`) | `ZAPIER_WEBHOOK_URL_WEBSITE` |
| Zap 2: Internal / phone enquiry | The team logs a call at `/intake` | `ZAPIER_WEBHOOK_URL_INTERNAL` |

> Webhooks by Zapier is a premium Zapier app. Paid plans include it, and you need a paid plan for multi-step Zaps like these anyway. If yours doesn't include it, Zapier will prompt you.

---

## Steps (do Zap 1 first, then repeat for Zap 2)

1. **Duplicate the Zap** in Zapier (⋯ → Duplicate). Keep the original switched on until the new one is tested, so no leads are missed.
2. In the copy, click the **trigger** step → **Change** → choose **Webhooks by Zapier** → event **Catch Hook** → Continue.
3. Copy the **webhook URL** Zapier shows (it looks like `https://hooks.zapier.com/hooks/catch/…`).
4. Paste it into the site's environment variables:
   - Zap 1 → `ZAPIER_WEBHOOK_URL_WEBSITE`
   - Zap 2 → `ZAPIER_WEBHOOK_URL_INTERNAL`

   Then redeploy (or ask your developer to).
5. Send a **test enquiry**:
   - Zap 1: fill in the form at `/onboarding`.
   - Zap 2: sign in and log a test call at `/intake`.
6. Back in Zapier, click **Test trigger**. You should see the test enquiry with fields like `first_name`, `phone` and `full_address`.
7. **Re-map every field** in the Dubsado and Slack steps. Changing the trigger clears the old Fillout fields, so each box needs the new field picked. Use the table below.
8. Test each action step, then **Publish** the new Zap and switch off the old Fillout one.

**Tip:** If a lead ever fails to reach Zapier, the dashboard flags it. Open the lead in `/admin` and press **Resend to Zapier**.

---

## Field map

| Old Fillout field | New field to pick in Zapier | Example |
| --- | --- | --- |
| First Name | `first_name` | Hardeep |
| Last Name | `last_name` | Kaur |
| Phone number | `phone` | +447507783268 |
| Email | `email` | hardeep@example.com |
| Your address → Address | `address_line_1` | 1b The Fairway |
| Your address → City | `address_city` | Leicester |
| Your address → State | `address_county` | Leicestershire |
| Your address → Zip Code | `address_postcode` | LE8 4EN |
| Your address → Country | `address_country` | United Kingdom |
| Property type | `property_type` | House |
| Bedrooms | `bedrooms` | 4 |
| What condition is your property in? | `property_condition` | Good |
| Tell us about your goals | `goal` | Get a short-let Income Estimate |
| Parking | `parking` | Private Parking |
| Do you have other properties? | `other_properties` | Yes (Up to 5) |
| Share your Listing Link | `listing_url` | https://airbnb.co.uk/rooms/… |
| What is the property currently being used for? | `current_use` | Vacant |
| Is the Property Furnished | `furnished` | Unfurnished |
| How did you hear about us? *(internal only)* | `hear_about_us` | Existing-client referral |
| If my property isn't right fit… | `partner_referral_consent` | Yes / No |
| Entry_Route (URL parameter) | `entry_route` | website / internal |

**New fields you can use:**

| Field | What it is |
| --- | --- |
| `full_name` | First and last name together |
| `full_address` | Whole address on one line. Handy for Slack and the Dubsado project name |
| `furnishing_plan` | Partly furnished or unfurnished properties only: *I'll furnish it myself* / *Elevate to furnish end-to-end* / *Not sure yet* |
| `lead_source` | `Website` for website enquiries, otherwise the "How did you hear about us?" answer. Map it to Dubsado's Project Source if that field is available in the Zapier action |
| `call_notes`, `taken_by` | Internal calls only: the notes typed during the call, and who logged it |
| `admin_url` | Link straight to the lead in the dashboard |
| `submitted_at_uk` | e.g. "9 Dec 2026, 13:20" (UK time) |
| `enquiry_id` | Reference number, e.g. `enq_3f9a1c2b7d4e` |
| `start_timeline` | How soon they'd be ready to start: *Ready to start now* / *Within the next 6 months* / *In 6–12 months* / *I don't have a property yet* |
| `marketing_channel` | Website only: where the visitor came from, e.g. *Meta ads*, *Google ads*, *Google search*, *Direct* |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` | Website only: the UTM tags on the ad link (blank if none) |
| `landing_page` | Website only: the first page they landed on, with its tags |

---

## Suggested Slack message (Zap 2)

```
📥 *New Internal Landlord Enquiry*

*Name:* {{full_name}}
*Phone:* {{phone}}
*Email:* {{email}}
*Property location:* {{full_address}}
*Bedrooms:* {{bedrooms}}
*Furnishing:* {{furnished}} {{furnishing_plan}}
*Ready to start:* {{start_timeline}}
*Enquiry source:* {{hear_about_us}}
*Logged by:* {{taken_by}}
*Call notes:* {{call_notes}}

📝 *Action required:* Open the Dubsado project, select the matching Project Source and complete the initial triage within 15 minutes.
<{{admin_url}}|Open lead>
```

For Zap 1 use the same message, with the title *New Website Landlord Enquiry* and `{{lead_source}}` in place of `{{hear_about_us}}`. Add `*Came from:* {{marketing_channel}} {{utm_campaign}}` to see which ad brought the lead in.

---

## Prefer one Zap instead of two?

Leave the two route-specific variables empty and set `ZAPIER_WEBHOOK_URL` only. Both routes then post to the same hook. In Zapier, add **Paths** (or a **Filter**) on `entry_route` = `website` / `internal` to send different Slack messages.
