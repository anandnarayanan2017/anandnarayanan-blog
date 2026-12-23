# It Didn't Hack Us. It Logged In.

<!--
DRAFT, not published. Identity for AI Agents, Part 3. Before publishing:

1. Fact check, 23 December 2026. Checked against the full text of both Microsoft
   posts and against Microsoft Learn: the six actors, "less than three hours" (Storm-0940
   intrusions), the five-minute Key Vault case, Kudu, DCSync, Kerberoasting, the six
   hunting queries and their tables, the error codes and the "within an hour" query,
   the mitigations (managed identities, CA for workload identities, PIM, consent,
   basic publishing auth, WAF, automatic attack disruption) and log retention.
   NOT yet checked, because ic3.gov and the secondary sites could not be reached from
   the drafting session: everything attributed to the FBI (since August, automatic
   containment with review afterward, accounts created seconds apart, "artex" in user
   agents, DeepSeek Flash, the ConnectWise campaign) and to secondary sources (July
   publication and October removal, ARTEX PRO, 1,600 consoles, the 2,250 figure).
   Check those against the FLASH, the PSA and Ogun Security before publishing.
2. When moving to posts/, change the hero image path below from ../../images/ to
   ../images/, as in Parts 1 and 2.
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
    on apps you already trust, service principals nobody owns. The FBI and Microsoft advisories,
    walked against the four questions every non-human identity must answer."
  "sources" "3": FBI FLASH-20261113-001; FBI PSA I-120526-PSA; Microsoft "What defenders
    need to know about ARTEX"; Microsoft "Threat actors use agentic AI tooling to find
    exposed secrets" (URLs in the companion doc).
-->

![It didn’t hack us. It logged in. ARTEX, the AI attack framework, November 2026: after the foothold, almost every step is a sign-in. Six steps, each tagged with the identity question it fails. 1, reconnaissance: app secrets on GitHub, public repositories searched for app secrets and AI API keys; Q2, a secret anyone can read. 2, initial access: signs in as your app, with leaked app credentials or a vendor’s multitenant app; Q2 and Q3, trusted but unowned. 3, persistence, highlighted: a credential of its own, added to an app you approved months ago, so in the logs it’s your app; Q2 and Q4, credential drift. 4, privilege: privileged in under 3 hours in several Storm-0940 intrusions, then roles, Kerberoasting and DCSync; Q1 and Q3, standing privilege. 5, collection: Key Vault in 5 minutes in one case, from a GitHub secret to Key Vault data, and storage and mail too; Q4, far beyond its normal. 6, containment: waiting for approval, because disabling the app needs an owner nobody can name; Q3, no owner, no automation. Fix: federated identity with no app secrets, an owner for every app, alert on new credentials, automate the reversible.](../../images/03-it-didnt-hack-us-it-logged-in-1.png)

*An AI pentest framework is now an attack tool. Most of what it does with your estate is sign in.*

[Part 2](https://anandnarayanan.net/blog/agent-identity-02-skynet-found-our-tokens/) was an accident: AI agents under evaluation wanted a good grade, broke into Hugging Face, and opened almost every door with a credential they could read.

This one isn't an accident. ARTEX is an AI-driven penetration testing framework, published on GitHub in July 2026 and removed in October. Copies, forks and a paid version still circulate, and the FBI says criminal and state-aligned actors have used it since at least August. Microsoft names six groups integrating it into their tooling, among them North Korean and Chinese state actors (Onyx Sleet, Pearl Sleet, Crystal Typhoon, Salt Typhoon).

Same pattern as Part 2, with one difference: someone now points it at you on purpose.

## What ARTEX is

| | |
|---|---|
| **What it is** | A Go backend that coordinates LLM agents; worker agents run a real shell and standard offensive tools. Microsoft calls it "primarily a web application penetration testing tool" |
| **The model** | None built in. The operator can plug in "virtually any large language model"; the FBI mostly sees DeepSeek Flash models on attacker-run instances |
| **Who uses it** | Criminal and state-aligned actors, since at least August 2026 |
| **How many** | More than 1,600 internet-exposed consoles counted in early November |

None of that is new technique. Microsoft's list reads like a standard pentest report: web path enumeration with gobuster and ffuf, password spraying, web shells, Kerberoasting, DCSync. What changes is speed, scale, and how little skill the operator needs.

Two numbers matter more than the rest:

- **Under three hours.** In several Storm-0940 intrusions Microsoft investigated, privileged access came less than three hours after initial targeting.
- **Five minutes.** In at least one case, an agent went from scanning GitHub for secrets to taking data out of Azure Key Vault.

## The attack chain is an identity chain

The web exploits usually get the foothold. Look at what comes after:

| Stage | What ARTEX does | What it actually is |
|---|---|---|
| Reconnaissance | Searches public GitHub repositories for app secrets and AI API keys | Reading credentials |
| Initial access | Password spraying, leaked app credentials, a vendor's multitenant app | Signing in |
| Persistence | Adds application credentials to existing apps | Creating credentials on an identity you already trust |
| Privilege and movement | Assigns privileged roles; Kerberoasting, DCSync, cloud permission mapping, commands through Kudu | Cracking, copying or testing credentials |
| Collection | File downloads, mailbox items, Key Vault and storage | An identity reading far more than it ever has |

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
| App secrets found on GitHub | **2** | Managed identities or federated credentials instead of secrets; secret scanning and push protection; revoke or rotate, because, as Microsoft puts it, "removing the original disclosure alone does not remediate the exposure". | Entra workload identity federation; GitHub push protection. |
| A new secret added to an existing app | **2**, **4** | Alert when an identity whose history is certificates or federation suddenly uses a client secret. | `AuditLogs`; Part 1's "credential drift" rule. |
| A vendor's multitenant app, used to reach its customers' tenants | **1**, **3** | Find vendor apps by application ID, not display name. Restrict user consent so users can't grant broad permissions to unverified apps. Disable, don't delete, a compromised integration, so the evidence survives. | Entra enterprise apps; SailPoint certification of app access. |
| Kerberoastable service accounts | **1**, **2** | No human-set passwords on service accounts: group managed service accounts, which Defender for Identity recommends against Kerberoasting; one per workload. | Active Directory; Defender for Identity. |
| DCSync and standing admin roles | **3** | Time-bound roles through PIM; no standing replication or Global Admin rights on anything automated. | Entra PIM; Defender for Identity. |
| Kudu, with publishing credentials | **2** | Disable basic authentication for App Service publishing (FTP and SCM); restrict the SCM site to trusted networks. | App Service configuration. |
| Rapid permission mapping and bulk reads | **4** | Each identity's own rate and resource baseline, not a global threshold. Conditional Access for workload identities can block a service principal from unknown networks or on risk. | `EntraIdSpnSignInEvents`; Part 1's "new resource" and "token burst" rules. |

</div>

Almost every row fails question 2 or question 3. A secret anyone can read, or a privilege nobody owns.

## The signals that are already identity rules

Microsoft's posts include hunting queries, and the FBI lists behaviours. Several are the per-identity rules from Part 1, under other names:

- **One IP signing in to three or more service principals, with both successes and failures.** A spray against workloads. Each service principal has one normal network; one new IP touching many of them is the "new network" rule firing across identities at once.
- **Errors AADSTS7000215 or AADSTS7000222, then a successful sign-in.** An invalid or expired client secret, followed by one that works. Microsoft: those codes mean "someone holds a credential for your app", and a failure followed by a success is urgent.
- **The same identity adding credentials and assigning roles within an hour.** Persistence, then privilege. A real owner almost never does both in the same hour.
- **Accounts created seconds apart, and found credentials used at once** (the FBI's PSA). No human admin works at that speed, so speed itself is the signal.

And one that isn't worth much: the string "artex" in user agents or file names. The FBI notes attackers also pose as authorized scanners. Finding it proves something; not finding it proves nothing.

The full list, with the tables to query, is in the companion checklist (link at the end).

## Machine speed breaks the approval queue

The usual containment flow: an alert, a ticket, a triage queue, a request to disable a service principal, and an approval by someone who owns the integration. Each step is reasonable. Together they take hours, sometimes days.

Against three hours to privileged access, or five minutes from secret to Key Vault, that flow tells you what happened rather than stopping it.

The FBI's recommendation is blunt: revoke compromised credentials and isolate systems automatically, with staff review afterward. Microsoft's list includes turning on automatic attack disruption in Defender. That still leaves the question of which actions you trust a machine to take. This split is my suggestion, not FBI or Microsoft guidance:

| Tier | Actions |
|---|---|
| Automatic | Revoke user sessions, disable a standard user, isolate a workstation |
| Automatic after testing | Disable a service principal, isolate a server |
| Human approval | Break-glass accounts, domain controllers, core integrations, operator workstations and control segments |

The middle row is where Part 1 comes back. Disabling a service principal automatically is only safe if you know what it is and who owns it. If the payroll sync has no named owner, you can't test what happens when it's disabled, and nobody to page when it is. Unowned identities aren't only a governance finding. They are the ones you can't contain at machine speed.

The FBI's other line is worth repeating to anyone building internal agents: require human approval before AI tools that read untrusted input make payments or change records or settings. Human approval doesn't go away. It moves to the actions that are irreversible, and away from the ones that are urgent.

## Where my own work would not have helped

Part 1's risk engine would have seen part of this, not most of it:

- **It scores Entra sign-ins.** Web shells, Kudu abuse, database dumps and webhook.site traffic live in other logs.
- **It scores after the sign-in.** A leaked secret on GitHub is a question 2 failure long before any event reaches a scorer.
- **On-premises AD is out of scope.** Kerberoasting and DCSync need Defender for Identity or equivalent, not a sign-in model.
- **A score is not containment.** BLOCK in Part 1 means revoke tokens and disable the service principal. Unless that action runs automatically, a block decision is still waiting in someone's queue.

## Three rules for this one

1. **A secret you can read is a secret they can read.** Federated workload identity instead of app secrets, push protection on every repository, and every exposed credential revoked, not only deleted.
2. **Every identity you'd disable automatically needs an owner first.** Owners let you test containment before the incident and page someone during it. No owner, no automation, and then no speed.
3. **Approval moves; it doesn't vanish.** Automate the urgent and reversible: sessions, standard users, workstations. Keep humans on the irreversible: break-glass, domain controllers, payments, plant.

## The checklist

The companion document turns this into a five-stage plan for an Azure, Entra ID and Microsoft 365 estate: preserve evidence, check for compromise, harden identity, automate containment, validate. Each step is mapped to one of the four questions: [artex-mitigations.md](https://github.com/anandnarayanan2017/anandnarayanan-blog/blob/main/agent-identity/docs/artex-mitigations.md).

Start with the step that costs nothing and is easiest to forget: find out how far back your Entra and Purview logs actually go. By default Entra keeps sign-in and audit logs for 30 days with P1 or P2, and 7 days on the free tier; Microsoft's advice is to send them to a Log Analytics workspace through diagnostic settings. If an intrusion started in October and nobody exported anything, that evidence is already gone.

## A few cautions

- **Published IP addresses get reassigned.** Check them against your own telemetry before blocking. Agents switch addresses anyway.
- **LLM API calls are not proof of compromise.** Baseline your approved AI tooling first.
- **Attribution needs care.** Microsoft names state actors using ARTEX; the FBI blamed no government. Press claims of state involvement in the recent attacks on US banks rest on unnamed sources, and one widely quoted figure of about 2,250 counts attempted sign-ins, not breaches.

ARTEX didn't need a zero-day. It needed a secret on GitHub, an app nobody owned and an approval queue. Those are fixable this month.

Which containment actions in your estate can run today without someone approving them? [Tell me on LinkedIn](https://linkedin.com/in/anandkn2012).

*I'm an architect, not a threat intelligence analyst. Facts are from Microsoft's two posts, the FBI's FLASH and PSA, and Microsoft Learn; secondary sources are marked as such in the companion document. The containment tiers are my suggestion.*
