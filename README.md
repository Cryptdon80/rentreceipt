# RentReceipt

Rent paid. Both sides can prove it.

A tenant and landlord payment proof timeline. Every claim, confirmation,
dispute and resolution is one event, sealed into a SHA-256 hash chain.
Edit an old amount and verification breaks at that exact event, in front
of everyone. No silent edits, no screenshot arguments.

Prototype for **Amplify Your Ideas** (AWS Builder Center), Commercial
Potential category. Prize pool $100,000 across five categories, category
champion $15,000 cash plus $5,000 AWS credits, runner-up $5,000 plus
$5,000. Deadline 15 January 2027, 23:59 PT. Nigeria was not on the
excluded list found in the queue check on 2026-12-23.

## Status, honestly

- Built locally on 2026-12-23. Not deployed. Not submitted. No signup done.
- The event requires a live app on AWS Amplify, a Builder Center profile,
  the #commercial-potential category tag, and an article about the build
  (the queue note says about 500 words). None of that is done yet.
- Whether AWS signup on the needed route demands a card is **unknown**.
  Check that first. If a card is demanded, stop and ask the owner.
  No deployment or card-free route is claimed anywhere in this repo.

## Run it

```bash
npm start          # serves on http://localhost:4174
npm test           # 10 core tests
```

No build step, no dependencies, no network calls. Open index.html through
any static server.

## What works

- Hash chained event ledger: lease started, payment claimed, payment
  confirmed, dispute raised, dispute resolved, note added.
- Pure JavaScript SHA-256, checked against the published "abc" test vector.
- Verification that recomputes every hash and names the broken event.
- Tamper demo: edit the September payment in a copy and watch it fail.
- Derived state: confirmed, claimed and disputed totals, months confirmed,
  arrears against rent due counting confirmed money only.
- Part payments and disputes as first class events, because rent in
  Nigeria often lands in parts and arguments need a record.
- Export to JSON and independent import verification, including a head
  hash stamp so trimming events off the end is also caught.
- Commercial Potential pitch built in: per unit pricing and a revenue
  sketch with sliders whose maths anyone can check.

## What is sample

Flat 4B in Yaba, the tenant, the landlord and the September to December
2026 payments are fictional. Pricing is a proposal, not sales.

## What is not built yet

- AWS Amplify deployment and the Builder Center article.
- Accounts and sign in for tenant and landlord (the demo acts as both,
  and says so on the page).
- Bank transfer feed, notifications, billing, multi unit landlord desk.

## Demo path, 60 seconds

1. Hero receipt: November paid in two parts, dispute resolved on record.
2. Timeline: December claim is amber, awaiting landlord. Confirm it.
3. Verify: chain passes. Then press the tamper demo and watch event 1 fail.
4. Restore, export the JSON, paste it back, edit an amount, verify fails.
5. Business: move the sliders. Landlords pay per unit, tenants stay free.

## Files

- `core.js` pure logic, no DOM. `app.js` interface. `styles.css` design.
- `tests/core.test.mjs` 10 tests. `RESEARCH.md` rubric and winner notes.
- `screenshots/` mobile 390px and laptop captures.
