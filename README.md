# Tirai

Privacy preflight for AI-agent payments on BNB Chain. Built for the BNB Chain Privacy Hackathon, AnomaPay track (Onchain Privacy Made Easy).

Live app: https://dogsme.github.io/tirai-bnb/

## What it does

Transparent BNB Chain payments publish sender, recipient, and amount forever. When an AI agent pays for data, compute, or services from a public wallet, competitors can reconstruct its suppliers, pricing, and strategy. Tirai closes that curtain before payment:

1. **Leak scan** - paste a BNB Smart Chain address. Tirai reads live balance, transaction count, and contract status from public RPC (no wallet connection) and grades the exposure.
2. **Shielded destination** - generate an AnomaPay keyring with the official `@anomaorg/anoma-app-sdk` (v2.0.1, loaded from jsDelivr) entirely in the browser, or validate a pay address you received with the SDK's own validator.
3. **Mandate and receipt** - set a per-payment cap and recipient allowlist. Tirai blocks out-of-mandate payments and seals approved ones into a SHA-256 receipt (WebCrypto) that can be disclosed to an auditor without revealing amount or recipient to the public.

## What stays private, what stays verifiable

- Private: payment amount and recipient link, when the payment itself settles through AnomaPay shielded resources.
- Verifiable: the receipt hash binds amount, cap, recipient label, pay address, and timestamp. Anyone given the receipt fields can recompute the hash.
- Public by design: the leak scan only reads already-public chain state.

## Honest limits

- Tirai is a preflight and receipt tool. It does not move funds, custody keys, or submit shielded transfers. Settlement runs through AnomaPay.
- The exposure grade is a heuristic over public balance, transaction count, and contract status, not a deanonymization audit.
- A generated keyring lives only in the page session. Export and store it securely before using the pay address for real funds.
- No users, no revenue, no mainnet funds touched. Static site, no backend, no build step.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server. The AnomaPay SDK loads from jsDelivr and BNB Smart Chain reads use public RPC endpoints, so an internet connection is required.

## Stack

Vanilla HTML/CSS/JS, official AnomaPay SDK, BNB Smart Chain public JSON-RPC, WebCrypto SHA-256. Design: paper ticket and curtain motif, no framework.

Icharu
