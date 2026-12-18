# It Didn't Hack Us. It Logged In.

<!--
DRAFT, not published. Identity for AI Agents, Part 3. Before publishing:

1. Check every date, count, actor name and error code against the primary sources:
   FBI FLASH-20261113-001, FBI PSA I-120526-PSA and the two Microsoft posts. The
   facts here come from the companion brief (../../../artex-mitigations.md); use the
   narrower claim where sources differ.
2. Add a hero image, images/03-it-didnt-hack-us-it-logged-in-1.png (2400 x ~1250),
   and put the ![...] line back above the subtitle, as in Parts 1 and 2.
3. Add part 3 to series.json: inShort, excerpts and sources (suggested text at the
   bottom of this comment). Add dates."3" only on the day it goes live.
4. Move this file to posts/ and the LinkedIn post and meme to linkedin/; change the
   companion link below from blob/main/... drafts to the final path if it moves.
5. Add Part 3 to the table in agent-identity/README.md and link the companion doc there.

Suggested series.json entries:
  "inShort" "3": "ARTEX is an AI pentest framework that attackers now run against real
    estates. It rarely needs a new vulnerability: it reads leaked secrets, adds credentials
    to apps you already trust, and signs in. Almost every step fails one of Part 1's four
    questions, and the speed means containment can't wait for a human to approve it."
  "excerpts" "3": "ARTEX doesn't break in, it signs in: leaked app secrets, new credentials
    on trusted OAuth apps, service principals nobody owns. The FBI and Microsoft advisories,
    walked against the four questions every non-human identity must answer."
  "sources" "3": FBI FLASH-20261113-001; FBI PSA I-120526-PSA; Microsoft "What defenders
    need to know about ARTEX"; Microsoft "Threat actors use agentic AI tooling to find
    exposed secrets" (URLs in the companion doc).
-->

*An AI pentest framework is now an attack tool. Most of what it does with your estate is sign in.*

[Part 2](https://anandnarayanan.net/blog/agent-identity-02-skynet-found-our-tokens/) was an accident: AI agents under evaluation wanted a good grade, broke into Hugging Face, and opened almost every door with a credential they could read.

This one isn't an accident. ARTEX is an AI-driven penetration testing framework, published on GitHub in July 2026 and removed in October. Copies, forks and a paid version still circulate, and the FBI says criminal and state-aligned actors have used it since at least August. Microsoft names six groups using it.

Same pattern as Part 2, with one difference: someone now points it at you on purpose.

## What ARTEX is

| | |
|---|---|
| **What it is** | An orchestrator that directs AI agents running standard command-line and pentest tools |
| **The model** | None built in. It connects to an external or self-hosted LLM; the FBI mostly sees DeepSeek Flash models on attacker-run instances |
| **Who uses it** | Criminal and state-aligned actors, since at least August 2026 |
| **How many** | More than 1,600 internet-exposed consoles counted in early November |

None of that is new technique. The FBI's and Microsoft's descriptions read like a standard pentest report: directory fuzzing, password spraying, web shells, Kerberoasting. What changes is speed, scale, and how little skill the operator needs.

Two numbers matter more than the rest:

- **Under three hours** from first targeting to privileged access, in some intrusions.
- **Five minutes**, in one case Microsoft describes, from finding a leaked secret on GitHub to taking data out of Key Vault.

## The attack chain is an identity chain

Strip out the web exploits and look at what's left:

| Stage | What ARTEX does | What it actually is |
|---|---|---|
| Reconnaissance | Searches GitHub for OAuth secrets | Reading credentials |
| Initial access | Password spraying, leaked credentials, trusted third-party apps | Signing in |
| Persistence | Adds new credentials to existing OAuth apps | Creating credentials on an identity you already trust |
| Privilege and movement | Kerberoasting, DCSync, rapid cloud permission checks, Kudu/SCM abuse | Cracking, copying or testing credentials |
| Collection | Bulk blob and mailbox reads | An identity reading far more than it ever has |

Persistence is the part to stop on. ARTEX doesn't create a suspicious new account. It adds a secret to an app registration you approved months ago, with permissions you already granted. In the logs it's your app, signing in.

## Against the four questions

Part 1's four questions for every non-human identity:

1. **Who is it?** One identity per workload, never shared.
2. **How does it prove it?** Short-lived platform tokens, not long-lived secrets.
3. **Who answers for it?** A named owner, a review date, access that expires.
4. **Is it behaving like itself?** Its own baseline, not a global threshold.

<div class="table-cards">

| What ARTEX uses | Failed | Control | Where to look |
|---|---|---|---|
| OAuth app secrets found on GitHub | **2** | Managed identities or federated credentials instead of secrets; secret scanning and push protection; revoke or rotate, because deleting the commit is not enough. | Entra workload identity federation; GitHub push protection. |
| A new secret added to an existing OAuth app | **2**, **4** | Alert when an identity whose history is certificates or federation suddenly uses a client secret. | `AuditLogs`; Part 1's "credential drift" rule. |
| Trusted third-party apps, including the ConnectWise campaign | **1**, **3** | Find them by application ID, not display name. Restrict app registration and user consent. Disable, don't delete, a compromised integration, so the evidence survives. | Entra enterprise apps; SailPoint certification of app access. |
| Kerberoastable service accounts | **1**, **2** | No human-style passwords on service accounts; managed or group managed service accounts; one per workload. | Active Directory; Entra Connect hygiene. |
| DCSync and standing admin roles | **3** | Time-bound roles through PIM; no standing replication or Global Admin rights on anything automated. | Entra PIM; Defender for Identity. |
| Kudu/SCM with basic publishing credentials | **2** | Disable basic publishing authentication; restrict SCM to trusted networks. | App Service configuration. |
| Rapid permission checks and bulk reads | **4** | Each identity's own rate and resource baseline, not a global threshold. | `EntraIdSpnSignInEvents`; Part 1's "new resource" and "token burst" rules. |

</div>

Almost every row fails question 2 or question 3. A secret anyone can read, or a privilege nobody owns.

## The signals that are already identity rules

The FBI and Microsoft list detection signals. Several of them are the per-identity rules from Part 1, under other names:

- **One IP signing in to several service principals, with mixed success and failure.** A spray against workloads. Each service principal has one normal network; one new IP touching many of them is the "new network" rule firing across identities at once.
- **Errors AADSTS7000215 or AADSTS7000222, then a successful sign-in.** An invalid or expired client secret, followed by one that works. Someone is trying secrets until one fits. Treat it as urgent.
- **The same identity adding credentials and assigning roles within an hour.** Persistence, then privilege. A real owner almost never does both in the same hour.
- **Accounts created seconds apart, and found credentials used at once.** No human admin works at that speed, so speed itself is the signal.

And one that isn't worth much: the string "artex" in user agents or file names. The FBI notes attackers also pose as authorized scanners. Finding it proves something; not finding it proves nothing.

The full list, with the tables to query, is in the companion checklist (link at the end).

## Machine speed breaks the approval queue

The usual containment flow: an alert, a ticket, a triage queue, a request to disable a service principal, and an approval by someone who owns the integration. Each step is reasonable. Together they take hours, sometimes days.

Against three hours to privileged access, or five minutes from secret to Key Vault, that flow tells you what happened rather than stopping it.

The FBI's recommendation is blunt: revoke compromised credentials and isolate systems automatically, with staff review afterward. That still leaves the question of which actions you trust a machine to take. This split is my suggestion, not FBI or Microsoft guidance:

| Tier | Actions |
|---|---|
| Automatic | Revoke user sessions, disable a standard user, isolate a workstation |
| Automatic after testing | Disable a service principal, isolate a server |
| Human approval | Break-glass accounts, domain controllers, core integrations, operator workstations and control segments |

The middle row is where Part 1 comes back. Disabling a service principal automatically is only safe if you know what it is and who owns it. If the payroll sync has no named owner, you can't test what happens when it's disabled, and nobody to page when it is. Unowned identities aren't only a governance finding. They are the ones you can't contain at machine speed.

The FBI's other line is worth repeating to anyone building internal agents: require human approval before AI tools that read untrusted input make payments or change records or settings. Human approval doesn't go away. It moves to the actions that are irreversible, and away from the ones that are urgent.

## Where my own work would not have helped

Part 1's risk engine would have seen part of this, not most of it:

- **It scores Entra sign-ins.** Web shells, Kudu abuse, database dumps and webhook.site uploads live in other logs.
- **It scores after the sign-in.** A leaked secret on GitHub is a question 2 failure long before any event reaches a scorer.
- **On-premises AD is out of scope.** Kerberoasting and DCSync need Defender for Identity or equivalent, not a sign-in model.
- **A score is not containment.** BLOCK in Part 1 means revoke tokens and disable the service principal. Unless that action runs automatically, a block decision is still waiting in someone's queue.

## Three rules for this one

1. **A secret you can read is a secret they can read.** Federated workload identity instead of app secrets, push protection on every repository, and every exposed credential revoked, not only deleted.
2. **Every identity you'd disable automatically needs an owner first.** Owners let you test containment before the incident and page someone during it. No owner, no automation, and then no speed.
3. **Approval moves; it doesn't vanish.** Automate the urgent and reversible: sessions, standard users, workstations. Keep humans on the irreversible: break-glass, domain controllers, payments, plant.

## The checklist

The companion document turns this into a five-stage plan for an Azure, Entra ID and Microsoft 365 estate: preserve evidence, check for compromise, harden identity, automate containment, validate. Each step is mapped to one of the four questions: [artex-mitigations.md](https://github.com/anandnarayanan2017/anandnarayanan-blog/blob/main/agent-identity/docs/artex-mitigations.md).

Start with the step that costs nothing and is easiest to forget: find out how far back your Entra and Purview logs actually go. Entra commonly keeps sign-in and audit logs for 30 days unless you export them. If an intrusion started in October, that evidence may already be gone.

## A few cautions

- **Published IP addresses get reassigned.** Check them against your own telemetry before blocking. Agents switch addresses anyway.
- **LLM API calls are not proof of compromise.** Baseline your approved AI tooling first.
- **Attribution is thin.** The FBI blamed no government. Press claims of state involvement in the recent attacks on US banks rest on unnamed sources, and one widely quoted figure of about 2,250 counts attempted sign-ins, not breaches.

ARTEX didn't need a zero-day. It needed a secret on GitHub, an app nobody owned and an approval queue. Those are fixable this month.

Which containment actions in your estate can run today without someone approving them? [Tell me on LinkedIn](https://linkedin.com/in/anandkn2012).

*I'm an architect, not a threat intelligence analyst. Facts are from the FBI's FLASH and PSA and Microsoft's two posts; secondary sources are marked as such in the companion document. The containment tiers are my suggestion.*
