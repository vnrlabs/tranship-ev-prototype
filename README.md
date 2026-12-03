# Tranship EV Hub Care – MVP 1.0 prototype

Interactive client discussion prototype based on BRD v1.0, 28 Nov 2026. Two independent static browser apps (no packages or build required). All data is fictional; no real authentication, payments, VAHAN, notifications, documents, mapping or calendar services.

## Run

From the repository root: `python -m http.server 8080`. Open http://localhost:8080/ for the launcher, `/mobile/` for the customer experience and `/web/` for Service Hub. Open both in tabs in the same browser/origin; localStorage and storage events share demo state. Each folder has its own CSS and data script so it can also be served separately, but cross-app synchronization requires a common origin. Reset demo from Settings or the web sidebar before a new presentation.

## Demo script

1. Open mobile home and Service Hub dashboard. Open EV-1042 on both. Review and approve the estimate on mobile. On web assign a technician, upload a sample PDF job card, progress through repair and QC, upload an invoice, advance to Invoice ready. Pay on mobile. Upload a delivery challan, advance to delivery and completed, then rate on mobile.
2. Open EV-1043 on web. Assess as on-road repair. Advance to service charge pending. Pay in mobile, assign technician and ETA in web, advance to arrival, upload estimate, advance to approval, approve in mobile, complete repair, invoice and final payment. Rate service.
3. Raise a fresh common RSA request on mobile by choosing a vehicle and tapping the mock map. Assess it as pickup in web, assign team and ETA, advance through collection/check-in and standard service. Assign drop team and complete delivery after payment.
4. Explore mobile vehicle management, notifications, profile, preferences, reminders, history and support. Demo login code is 123456. Web new check-in supports mock VAHAN lookup and manual entry.

## Scope mapping

- Mobile: EVA001–EVA014 represented by demo screens and interactions. Email OTP, actual biometric/device/calendar integrations and document downloads are not implemented; document view is a filename preview. Mobile login is a simulation, not a security boundary.
- Web: SHF001–SHF013 (SHF012/013 called SHF014/015 in appendix) represented by dashboard, check-in, booking details, assignments, upload-name mock, status progression, payment link mock and history. No actual file bytes are stored. Status progression and gating are proposed discussion behavior, not finalized business rules. No automated document creation.
- NOT001–005: in-app history and channel preferences; external deliveries simulated, not connected. CFG001–008: representative seeded data, not an admin UI. FS001–011 excluded, including RBAC and separate technician UI, reports and masters.
- Visual identity, demo names, prices, workflow sequencing details, sample vehicle illustration and layout are design proposals for client review, not approved branding.

## Publish

Create a private GitHub repository named `tranship-ev-prototype`, then run `git remote add origin <repository-url>` and `git push -u origin main` from the local repository (or initialize/commit after extracting the zip). No credentials are included.
