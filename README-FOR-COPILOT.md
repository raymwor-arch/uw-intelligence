# UW Intelligence — handoff for Copilot

Read this file first. The underwriting source is under `src/lib/uw`, `src/routes`, and `src/components`.

The product is a browser demo for underwriters. Drop in a broker or client email and get an account-level risk summary. It is not a bind, decline, or pricing system.

## Product rules

- Traditional Chinese on the left, English on the right. Use the `Bi` component.
- History is the first menu item. Work starts at Intake.
- One path: whole email, one account, lines of business, referral result, terms direction.
- A blank is not a clean risk.
- The model may extract, file, and draft. It must not bind, decline, or invent a price.
- Emails, companies, and rules in the demo are fictional.
- SharePoint is a saved URL only. The app does not read that site.
- Demo state key: `uw-intelligence-demo-v2`.

## Screens

- `/history` pipeline: account name search, lines, period, producer or direct, status 要轉介 / 可以出 call / 已出 call. Delete stays.
- `/` intake.
- `/accounts/$accountId` bilingual risk summary.
- `/templates` summary templates for Property, EC, SME package, Professional liability.
- `/library` demo guidelines plus the saved SharePoint location.
- `/assistant` demo-library search only.
- `/scenarios` hypotheticals that do not overwrite the assessment.
- `/governance` engine self-check.
- `/settings` role, flags, SharePoint URL.
- `/cases/$caseId` line-level desk. Not a front-door menu item.

`/assess`, `/referral`, and the accounts index still exist. They are not the front door.

## Not built yet

1. Missing-information reply. After it is marked sent, History shows waiting on the broker and the number of days.
2. One-page quote only after 可以出 call. Keep every version. Do not invent the premium.
3. Block 已出 call while a referral is still open. Store who signed, when, and which version.

Do not add auto-bind, auto-pricing, or more menu tabs.
