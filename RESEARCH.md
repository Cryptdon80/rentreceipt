# RentReceipt research note

Written 2026-12-23 from the task brief, the local queue file
(QUEUE-NEXT-2026-12-23.md), RULES.md, and a web check of the official
AWS Builder Center pages the same day.

## Event facts used

- Amplify Your Ideas, AWS Builder Center. Submission period 7 December
  2026 to 15 January 2027, 23:59 PT.
- $100,000 cash pool over five categories. Per category: champion
  $15,000 cash plus $5,000 AWS credits, runner-up $5,000 plus $5,000.
  Ten paid projects total, so the field is the real opponent.
- Categories include Commercial Potential, tagged #commercial-potential.
  RentReceipt fits because the payer is obvious: landlords per unit.
- Entry needs a Builder Center profile, a live web app on AWS Amplify,
  the Amplify skill proof the event asks for, and an article about the
  build. Queue note: about 500 words.
- Judging runs in gates: AI plus human scoring, human judging, finalist
  revisions with feedback, then final judging. Winners announced the
  week of 22 February 2027. A build that reads clearly to an AI scorer
  and still rewards a human judge is the target shape.
- Nigeria was not on the excluded list found in the queue check.
  Recheck the official rules before registering.
- Card route unknown. AWS account creation may demand a card. That check
  comes before any signup, and a card demand stops the line for the owner.

## Universal rubric, applied

Judges everywhere score some mix of innovation, problem, technical depth,
usefulness, presentation and scalability. RentReceipt answers each in
the product itself, not only in the writeup:

- Innovation: one metaphor everywhere, the receipt. The mechanism is the
  name. Disputes and part payments are events, never edits.
- Problem: rent proof arguments between tenant and landlord, with a
  concrete sample story judges can follow in 30 seconds.
- Technical: real SHA-256 hash chain, tamper localisation, export and
  import verification, 10 tests including a published hash vector.
- Usefulness: arrears counting confirmed money only is the detail a
  landlord actually opens the app for.
- Presentation: paper receipt identity, 3D tilted receipt card, dotted
  grid, bold highlighted mechanism, proof pill style honesty section.
- Scalability and commercial: per unit pricing, agency tier, revenue
  sketch with checkable maths and no invented market size.

## Winner lessons carried in, originally

From the local winner standard in RULES.md (Rent-A-Bot and Seesaw style
reference quality, mechanism only, never copied layout or text):

- One metaphor everywhere: receipt, seal, chain, timeline.
- Seeded demo personas for every role: tenant claims, landlord confirms
  or disputes, both visible on one timeline.
- A failure path judges can trigger: the tamper demo breaks the chain
  on purpose and names the event.
- Machine readable surface: JSON export anyone can verify independently.
- Design restraint with one strong accent family: teal, amber, paper.
- Never claim unbuilt work: the proof section splits implemented, sample
  and not yet, and the Amplify deployment is listed as not yet.

## Risks and open checks

1. Card demand at AWS signup. Unknown. Check before building further.
2. Finalist revision gate rewards a live app that can improve fast.
   Keep the core dependency free so Amplify hosting stays trivial.
3. Commercial Potential is likely a crowded category. The wedge is the
   two sided proof story plus part payment realism, not generic rent
   collection.
4. Article quality matters. Draft it from the demo path in the README,
   with the tamper moment as the hook.
