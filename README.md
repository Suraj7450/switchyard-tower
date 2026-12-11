# Switchyard Tower

Visit three small studios in a rotatable tower, submit a job to a public Pollinations agent, and review the result. Research and outreach use Floret. The API consultancy uses Polli. Pollinations Pay lets each visitor approve their own spending limit.

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

The building has a floor directory, elevator controls, a separate draft and result per office, and a leasing application saved in the visitor’s browser as a demo. Reports stay in memory and no messages are sent on your behalf. Serve from a static HTTPS host or localhost. No build step is required.

## Pollinations integration

- **Sign-in:** [auth.js](auth.js) uses Pollinations Pay authorization-code flow with PKCE. Connect sends visitors to `https://enter.pollinations.ai/authorize`. The callback validates `state` and exchanges the code at `https://enter.pollinations.ai/api/oauth/token`. The scoped token stays in session storage.
- **Agent request:** [app.js](app.js) posts the visitor’s brief to `https://gen.pollinations.ai/v1/chat/completions` with their scoped bearer token and displays the returned report for human review.
- **Default agents:** Signal Desk and Plainspoken Studio use [`community/pollinations-ai/floret`](https://gen.pollinations.ai/v1/models/community/pollinations-ai/floret). API Workshop uses [`community/pollinations-ai/polli`](https://gen.pollinations.ai/v1/models/community/pollinations-ai/polli). Both model endpoints return `paid_only: false`. Jobs use the visitor’s authorized balance.
