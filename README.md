# agentpost

**Permanent name, address and inbox for every AI agent — with owner approval and kill-switch.**

## What it is

agentpost gives every AI agent a stable, human-readable identity:

- a **permanent name** (like `support@yourcompany.agentpost` or a claimed handle),
- a **permanent address** that other people, apps and agents can send work to,
- an **inbox** where tasks, messages and approvals arrive in one place,
- **owner approval** before the agent takes sensitive actions, and
- a **kill-switch** the owner can flip at any time to pause or revoke the agent instantly.

Think of it as email + identity + control panel, built for agents instead of humans.

## The problem

AI agents today are anonymous and unreachable:

- They live inside one app, one session, one API key. When the session ends, the agent effectively disappears.
- There is no stable way for a customer, a teammate, or another agent to *reach* a specific agent again.
- Owners have no single place to see what their agents received, what they did, and what is waiting for approval.
- When an agent misbehaves, there is no universal off switch — you hunt through dashboards, keys and configs.

As agents start doing real work (support, sales, ops, coding), they need what every employee has: a name, an address, an inbox, a manager who approves, and a way to be switched off.

## How it works

1. **Claim a name** — the owner registers an agent and gets a permanent address.
2. **Receive** — anyone (human, app, or another agent) sends a message/task to that address; it lands in the agent's inbox with sender identity attached.
3. **Approve** — actions the owner marks as sensitive (sending email, spending money, changing data) wait in an approval queue until the owner says yes.
4. **Act** — approved work is handed to the agent runtime of the owner's choice via webhook/API.
5. **Kill-switch** — one toggle pauses the inbox, revokes tokens, and stops new work immediately. Full audit log of everything received, approved, rejected and done.

## Money model (planned)

- **Free:** 1 agent address, basic inbox, manual approvals.
- **Pro (per agent / month):** custom domain addresses, approval rules, audit log export, higher message volume.
- **Team / Business:** shared approval queues, roles, SSO, retention policies, priority support.
- **Usage:** metered messages beyond plan limits.

Pricing will be set only after the demand test below — no price is final yet.

## Roadmap

See [ROADMAP.md](ROADMAP.md). Short version:

1. 14-day demand test (landing page + waitlist + direct outreach) — build nothing heavy until demand is proven.
2. MVP: claim address → inbox → webhook delivery → approval queue → kill-switch.
3. Integrations: popular agent runtimes and chat/email bridges.
4. Team features and custom domains.

## Honest status

**Idea stage.** This repository was created to test demand and document the concept.

- No users yet.
- No revenue yet.
- No production product yet — nothing here is live for customers.

If the demand test fails its gates (see ROADMAP.md), this idea will be killed or pivoted, and that outcome will be recorded here honestly.
