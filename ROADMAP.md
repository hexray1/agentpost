# agentpost — Roadmap

## Phase 0: 14-day demand test (now)

Goal: prove real demand before building the product.

- [ ] Landing page explaining the concept with a waitlist form
- [ ] Direct outreach to people/teams already running AI agents
- [ ] Post the idea in relevant builder communities
- [ ] Talk to at least 10 potential users about how they reach/control their agents today

### Gates to proceed to MVP

Proceed only if at least two of these are true after 14 days:

- 100+ waitlist signups from people who actually run agents
- 10+ serious conversations where the pain (reachability / approval / kill-switch) is confirmed unprompted
- 3+ people willing to pay or pre-commit to a pilot

### Kill criteria

Kill or pivot if, after 14 days of genuine outreach:

- Fewer than 25 waitlist signups, **and**
- Fewer than 3 confirmed pain conversations, **and**
- Nobody willing to pilot

If killed, record the result in the README and stop. No zombie projects.

## Phase 1: MVP (only if gates pass)

- Claim a permanent agent name/address
- Inbox: receive messages/tasks via API and a simple web UI
- Webhook delivery to the owner's agent runtime
- Approval queue for sensitive actions
- Kill-switch: pause inbox + revoke tokens instantly
- Audit log: received / approved / rejected / done

## Phase 2: Integrations

- Bridges: email in/out, chat apps, popular agent frameworks
- Agent-to-agent messaging using agentpost addresses
- Approval rules (auto-approve low-risk, always-ask high-risk)

## Phase 3: Team & business

- Custom domains
- Shared approval queues and roles
- SSO, retention policies, log export
- Paid plans (see README money model)

## Principles

- Owner always in control: approval + kill-switch are core, not add-ons.
- Honest status at every stage: no fake users, no fake revenue, no inflated claims.
- Demand first, build second.
