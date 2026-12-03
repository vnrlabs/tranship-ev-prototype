# Service Hub workspace – expanded client demo

The web prototype now includes dedicated work queues and booking-level activity screens, rather than a single form for every operation. Run from the repository root with `python -m http.server 8080`; open `/web/` and `/mobile/` in separate tabs under the same origin. The mobile code and shared storage key/schema are unchanged. Use a new browser tab or reset demo data before presenting.

## BRD screen coverage

| Requirement | Screen |
|---|---|
| SHF001 | Operations overview, all bookings, RSA assessment, booking overview |
| SHF002 | Customer/vehicle check-in, existing customer lookup, simulated VAHAN, manual entry |
| SHF003 | Repair & quality check, current status, next workflow action, status history |
| SHF004 | POC assignment / reassignment |
| SHF005 | Inspection / estimate management, draft upload, publish, replacement and change-request review |
| SHF006 | Technician assignment / reassignment, ETA for on-road |
| SHF007 | Job cards: draft, confirm, preview, replacement |
| SHF008 | Invoice details, payable amount, next service date, draft and publish |
| SHF009 | Invoice payment links, generate/share and observe mobile payment |
| SHF010 | Delivery challans, draft and publish |
| SHF011 | RSA service charge amount, link generation/share and payment status |
| SHF012 (SHF014 appendix) | Pickup/drop team, separate ETAs, transport milestones |
| SHF013 (SHF015 appendix) | Vehicle history, previous booking and document references |

## Walk-through

1. **In-hub (EV-1042):** open Inspection & estimates, review existing estimate, approve on mobile, return to web. Assign technician and mark assignment; upload a sample PDF job card and confirm it; mark repair in progress, repair completed, quality check. Enter payable amount and next service date, stage an invoice PDF (or use the sample PDF button) and publish, mark invoice ready. Generate/share the demo invoice link, pay on mobile. Publish a delivery challan PDF, mark ready for delivery, complete and rate on mobile.
2. **On-road RSA (EV-1043):** choose RSA assessment, enter findings and select on-road repair. Save charge, generate/share link, mark service charge pending. Pay on mobile. Assign technician and ETA, mark assigned/arrived, record findings, stage and publish estimate, mark awaiting approval. Approve on mobile. Mark repair in progress/completed, publish invoice, mark invoice ready, pay on mobile, complete and rate.
3. **Pickup/drop:** raise a common RSA request on mobile. On web assess as pickup, select team/ETA, mark assigned/collected/check-in. Follow the same POC, inspection, estimate, technician, job card, repair/QC and invoice steps. After payment assign drop-off team/ETA, publish challan, mark delivered and completed. Rate on mobile.

## Prototype boundaries

All 13 Service Hub requirements are represented as interactive screens, not production implementations. Document selection stores filenames only; previews are illustrative. Payment links, notification deliveries, VAHAN, staff login and ETA are simulated. Customer approval and payment change shared demo status through the unchanged mobile application. Configuration masters are seeded; no admin panel, separate staff interfaces, RBAC, reports or automated document generation. Status gates, document locking, fields and visual branding are design proposals for discussion; the BRD does not fully define replacement or exceptional lifecycle rules. No new external dependencies.

The consolidated version also retains the dedicated customer drop-off, on-road repair, pickup dispatch, drop-off dispatch and estimate queues, sample PDF staging, dispatch notes, QC observations and mobile app shortcuts. Use the sample PDF buttons for a no-file client demonstration.
