# Switchyard Tower

Visit three small studios in a rotatable tower, submit a job to a public Pollinations agent, and review the result. Research and outreach use Floret. The API consultancy uses Polli. Pollinations Pay lets each visitor approve their own spending limit.

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

The building has a floor directory, elevator controls, a separate draft and result per office, and a leasing application saved in the visitor’s browser as a demo. Reports stay in memory and no messages are sent on your behalf. Serve from a static HTTPS host or localhost. No build step is required.

## Pollinations integration

- [Sign-in implementation](auth.js) uses Pollinations Pay with OAuth authorization code and PKCE. The visitor approves model access and a spending limit, and the app keeps the scoped token in session storage.
- [Agent request implementation](app.js) posts the brief to `https://gen.pollinations.ai/v1/chat/completions`. Each request uses the visitor’s scoped token. Owner review shows the final report and its citations.
- [Floret model record](https://gen.pollinations.ai/v1/models/community/pollinations-ai/floret) covers Signal Desk and Plainspoken Studio. [Polli model record](https://gen.pollinations.ai/v1/models/community/pollinations-ai/polli) covers API Workshop. Both agent records list `paid_only: false`.

To reproduce the live check, open [Switchyard Tower](https://suraj7450.github.io/switchyard-tower/), connect Pollinations, and run “List three things a repair café should track in its first month” on Signal Desk. The December 12 live run returned a cited brief on repair outcomes, attendance, and visitor feedback. Running the job can use your balance.
