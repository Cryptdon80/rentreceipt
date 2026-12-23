# Changelog

## 0.1.0, 2026-12-23

- First prototype build, local only. Not deployed, not submitted.
- Core: SHA-256 implementation, hash chained event ledger, verification
  with broken event localisation, derived balances and arrears, export
  and import verification, tamper copy helper, revenue model.
- Interface: paper receipt identity, 3D tilted receipt card with pointer
  tilt, hamburger menu (lines to X, words with small arrows), timeline
  with landlord confirm, dispute and resolve actions, add payment form,
  verify and tamper demo, JSON export and paste to verify, pricing and
  revenue sliders, proof section (implemented, sample, not yet).
- Tests: 10 of 10 passing, including the published SHA-256 vector,
  tamper and removal detection, dispute state changes, arrears maths,
  export and import round trip, and invalid payment refusal.
- Screenshots: mobile 390px and laptop, home and timeline and verify.
- Open: AWS card route check, Amplify deployment, Builder article,
  accounts, bank feed, billing. None claimed as done.
