# BNB Chain Privacy Hackathon submission draft

Track: AnomaPay - Onchain Privacy Made Easy ($10,000 pool)
Deadline: 15 Jan 2027 23:59 UTC. Judging ends 22 Jan 2027.
Submission needs four links: codebase, app website, X post, video pitch.

- Codebase: https://github.com/dogsme/tirai-bnb
- App: https://dogsme.github.io/tirai-bnb/
- X post: PENDING user approval (Twitter paused, one-off ask)
- Video pitch: phase 3, record real app running live

## Project name
Tirai - Privacy preflight for agent payments on BNB Chain

## One-liner
Before your AI agent pays in public on BNB Chain, Tirai scans what its wallet leaks, generates a real AnomaPay pay address, checks the payment against your mandate, and seals a selective-disclosure receipt.

## Description
Transparent payments publish sender, recipient, and amount forever. For AI agents paying for data, compute, and services, that leaks suppliers, pricing, and strategy to anyone watching.

Tirai makes AnomaPay privacy usable in three steps. First, a leak scan reads any BNB Smart Chain address from public RPC, no wallet connection, and grades its exposure from live balance, transaction count, and contract status. Second, it generates an AnomaPay keyring with the official @anomaorg/anoma-app-sdk entirely in the browser and produces a shareable pay address, or validates a received pay address with the SDK validator. Third, a mandate check enforces a per-payment cap and recipient allowlist, then seals approved payments into a SHA-256 receipt that can be shown to an auditor without revealing amount or recipient on the public chain.

What stays private: amount and recipient link when settlement runs through AnomaPay shielded resources. What stays verifiable: the receipt hash binds amount, cap, recipient, pay address, and time. Honest limits: Tirai is a preflight and receipt tool, it does not move funds or custody keys, and the exposure grade is a heuristic over public state. No users, no revenue, no mainnet funds touched.

## Rules verified 2026-12-19
- Online 15 Dec 2026 12:00 UTC to 15 Jan 2027 23:59 UTC, HackQuest registration.
- Four submission links required for every track.
- AnomaPay track welcomes technical, LLM-assisted, and non-code entries. No KYC found in public rules; prize payout terms not stated on public page, verify at registration.
- Judging per track criteria, ends 22 Jan 2027 23:59 UTC.

## Remaining steps
1. Register on HackQuest, choose AnomaPay track.
2. X post introducing Tirai, needs Icharu approval (one-off exception to Twitter pause).
3. Video pitch showing the real app: leak scan, pay address generation, mandate receipt.
4. Submit four links before 15 Jan 2027 23:59 UTC.
