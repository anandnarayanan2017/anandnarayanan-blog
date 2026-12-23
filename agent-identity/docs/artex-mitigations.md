# ARTEX: tool summary and mitigations

*As of 18 December 2026. Scope: Azure / Entra ID / Microsoft 365 estate.*

Companion to [Identity for AI Agents Part 3](blog/drafts/posts/03-it-didnt-hack-us-it-logged-in.md).
The post makes the argument; this document is the checklist a SOC or identity team can work through. The
**Q** column maps a step to Part 1's four questions for every non-human identity:

1. **Who is it?** 2. **How does it prove it?** 3. **Who answers for it?** 4. **Is it behaving like itself right now?**

**Fact-check status (23 December 2026).** Items from the two Microsoft posts and Microsoft Learn were
checked against the full text. Items marked † come from the FBI FLASH and PSA or from secondary sources,
which could not be reached when this was checked. Read those as reported, not confirmed.

<!--
DRAFT. Before publishing Part 3, check the † items against the FBI FLASH, the FBI PSA
and Ogun Security, then drop the marks you confirm. When Part 3 is published, change
the link above to ../blog/posts/ ... and link this file from agent-identity/README.md.
-->

## Summary

- ARTEX is an AI-driven penetration testing framework that attackers now use to automate intrusions.
- It mostly chains weaknesses that already exist. What changes is the speed, scale and low skill required.
- In several Storm-0940 intrusions Microsoft investigated, privileged access came less than three hours after
  initial targeting, so containment cannot depend on a human approving every step.
- Priorities: preserve logs, check for compromise, restrict admin paths and identities, then automate containment.

## The tool

| | |
|---|---|
| **Type** | A Go backend that coordinates LLM agents; worker agents run a real shell and offensive tools. Microsoft: "primarily a web application penetration testing tool" |
| **Model** | None built in; the operator can configure "virtually any large language model". The FBI mostly sees DeepSeek Flash models on attacker-run instances † |
| **Origin** | Published on GitHub in July 2026 by a developer using the name "Autumn-27", who works at a Chinese company † |
| **Status** | Repository removed 8 October 2026. Copies, forks and a paid version (ARTEX PRO) still circulate † |
| **Known abuse** | Since at least August 2026, by criminal and state-aligned actors † |
| **Exposure** | More than 1,600 internet-exposed consoles counted in early November 2026 † |
| **Actors named by Microsoft** | Storm-0940, Storm-3358, Onyx Sleet, Pearl Sleet, Crystal Typhoon, Salt Typhoon |

### How attacks work

| Stage | Typical activity | Q |
|---|---|---|
| Reconnaissance | Port scans and web path enumeration (gobuster, ffuf), API endpoint enumeration, searching public GitHub for app secrets and AI API keys | 2 |
| Initial access | Web application flaws, password spraying, leaked app credentials, a vendor's multitenant app used to reach downstream tenants | 2, 3 |
| Persistence | Web shells, application credentials added to existing apps | 2, 4 |
| Privilege and movement | Privileged role assignments, Kerberoasting, DCSync, cloud permission mapping, commands through Kudu | 1, 2, 3, 4 |
| Collection and exfiltration | File downloads, mailbox items, Key Vault and storage, database dumps; scripts delivered and command output returned through rotating webhook.site URLs | 4 |

## Mitigations

### 1. Immediately: preserve evidence

- [ ] Export Entra sign-in and audit logs, Purview audit records, Graph telemetry and SIEM data.
- [ ] For ConnectWise-related activity, cover at least 1 October 2026 onward. †
- [ ] Send Entra sign-in and audit logs to a Log Analytics workspace with diagnostic settings, and turn on
      Microsoft Graph activity logs (Entra ID P1 or P2).
- [ ] Check actual retention. By default Entra keeps sign-in and audit logs for 30 days with P1/P2 and 7 days
      on Free; only exported copies last longer.
- [ ] Do not delay urgent containment while waiting for exports.

### 2. This week: check for compromise

- [ ] Search every M365 tenant for affected ConnectWise apps, by application ID rather than display name. *(Q1)* †
- [ ] Keep affected ConnectWise connections disabled until the vendor gives restoration instructions. Do not
      delete the enterprise apps as a first response. *(Q3)* †
- [ ] Review failed and successful service principal sign-ins separately. *(Q4)*
- [ ] Review Entra audit logs for new app credentials, owners, consent grants, role assignments and
      Conditional Access changes. *(Q2, Q3)*
- [ ] Run the six hunting queries in Microsoft's 25 November post and the five in its 5 November post
      (`EntraIdSpnSignInEvents` needs Entra ID P2). Empty results mean little if the logs were not collected.

### 3. Weeks 1-2: reduce exposure and harden identity

**Attack surface**
- [ ] Inventory all internet-facing apps, including partner portals, legacy services and integrations.
- [ ] Restrict cloud admin, Kudu/SCM, hypervisor and backup management to trusted networks.
- [ ] Disable basic publishing authentication where it is not required. *(Q2)*

**Identity and secrets**
- [ ] Require MFA for all users and phishing-resistant MFA for admins; block legacy authentication.
- [ ] Use PIM for time-bound roles and Conditional Access for workload identities. *(Q3, Q4)* CA for workload
      identities needs a Workload Identities Premium licence, covers single-tenant service principals only (not
      managed identities) and can only block.
- [ ] Restrict app registration, and set user consent so users can't grant broad permissions to unverified apps. *(Q3)*
- [ ] Move from app secrets to managed identities; enable secret scanning and push protection. *(Q2)*
- [ ] Revoke or rotate any exposed credential; deleting it from the repository is not enough. *(Q2)*
- [ ] Replace long-lived machine credentials with short-lived, narrowly scoped tokens. *(Q2)*

**Internal AI tools and agents**
- [ ] Require human approval before tools that read untrusted input make payments or change records or settings. *(Q3)* †
- [ ] Disable local (key) authentication on AI services so they accept only Entra ID. *(Q2)*

**Applications and APIs**
- [ ] Set the Application Gateway WAF to prevention mode; add rate limiting and bot protection.
- [ ] Enforce server-side, object-level authorization.
- [ ] Alert on sequential lookups and unusually high record counts per session.
- [ ] Hide stack traces, SQL errors and internal paths from unauthenticated users.

### 4. Weeks 2-4: automate containment

The FBI recommends that core containment, such as revoking compromised credentials and isolating systems,
runs automatically, with staff review afterward. † Microsoft recommends enabling automatic attack disruption in
Defender. The tiers below are a suggested split, not FBI or Microsoft
guidance.

| Tier | Actions |
|---|---|
| Automatic | Revoke user sessions, disable a standard user, isolate a workstation |
| Automatic after testing | Disable a service principal, isolate a server |
| Human approval | Break-glass accounts, domain controllers, core integrations, operator workstations and control segments |

### 5. Month 2: validate

- [ ] Run an authorized exercise and measure time from alert to containment. Suggested target: minutes.
- [ ] Fix gaps found in logging, alerting and playbooks, then retest.

## Detection signals

| Signal | Where to look | Q |
|---|---|---|
| One IP signing in to three or more service principals, with at least one success and one failure | `EntraIdSpnSignInEvents` | 4 |
| Errors AADSTS7000215 or AADSTS7000222 followed by a successful sign-in (urgent) | Service principal sign-in logs | 2, 4 |
| "artex" in user agents or file names (easily changed, so absence proves nothing) † | Web, sign-in and endpoint logs | |
| Same user or app adding or changing app credentials and assigning directory roles or app permissions within an hour | `AuditLogs` | 2, 3 |
| Web or app server process starting shells or download tools many times within five minutes | `DeviceProcessEvents` | |
| .php, .jsp or .aspx files created or changed by web or database server processes | `DeviceFileEvents` | |
| One IP requesting 100+ distinct paths with 50+ client errors in a minute | `AppServiceHTTPLogs`, `AGWAccessLogs`, `W3CIISLog` | |
| Blob write/delete tests and ARM deployment dry-runs in quick succession (not in Microsoft's posts) † | Azure activity and storage logs | 4 |
| Servers calling webhook or file-sharing services unexpectedly; LLM API calls from servers † | Firewall, proxy and DNS logs | 4 |

## Cautions

- **IP blocking:** published addresses may be reassigned. Check them against current telemetry before blocking.
- **LLM traffic:** calls to LLM providers are not proof of compromise. Baseline approved AI tooling first.
- **Attribution:** press claims of state involvement in the recent attacks on US banks rest on unnamed sources.

## Open questions for the SOC

1. How far back do our Entra and Purview logs go?
2. Is any affected ConnectWise app authorized in any of our tenants?
3. Which containment actions can run today without approval?

## Key points by source

### FBI FLASH-20261113-001 (13 November 2026) †
- Criminal and state-aligned actors have used ARTEX since at least August 2026.
- Peripheral systems are a main way in: partner portals, legacy services and third-party integrations.
- Covers the ConnectWise campaign and says to review activity from 1 October 2026.
- **Takeaway:** reduce exposure, review service principals, preserve logs.

### FBI PSA I-120526-PSA (5 December 2026) †
- Updates the FLASH and widens it from ARTEX to agentic attack tools in general.
- Typical behavior: bursts of traffic, failed requests quickly reworked, found credentials used at once,
  accounts created seconds apart.
- "artex" can appear in user agents and file names, but attackers also pose as authorized scanners.
- Targets include ADFS, Azure AD/B2C and Exchange sign-in endpoints.
- **Takeaway:** automate credential revocation and isolation, with staff review afterward. Use short-lived
  machine credentials. Require human approval before internal AI tools that read untrusted input make
  payments or change records or settings.

### Microsoft: What defenders need to know (25 November 2026)
- Names six threat actors using ARTEX for reconnaissance, credential attacks and web exploitation.
- In several Storm-0940 intrusions, privileged access came less than three hours after initial targeting.
- Provides Defender, Defender for Identity (Kerberoasting, DCSync), Entra ID Protection and Sentinel
  detections, plus six hunting queries (four Defender XDR, two Sentinel).
- Mitigations include managed identities, CA for workload identities, PIM, consent settings, disabling basic
  auth for App Service publishing, WAF prevention mode and automatic attack disruption.
- **Takeaway:** the main technical reference for an Azure/Entra estate.

### Microsoft: Exposed secrets (5 November 2026)
- Agents searched GitHub for leaked secrets, then signed in to Azure as service principals.
- In one case, it took five minutes to go from finding a secret to exfiltrating Key Vault data.
- They also looked for AI service credentials and model deployments.
- AADSTS7000215 (invalid secret) or AADSTS7000222 (expired secret) means someone holds a credential for your
  app; a failure followed by a success is urgent. Five more hunting queries.
- **Takeaway:** deleting a leaked secret from a repository is not enough; revoke or rotate it. IP blocking
  alone is weak because agents switch addresses.

### 1898 & Co. brief †
- Restates the FBI guidance for operators. No new vulnerability is needed; existing weaknesses are chained.
- **Takeaway:** a short version for management.

### Red Tiger Security (6 December 2026) †
- Notes that the FBI reports no attack on an operational technology (plant control) network.
- Its view: revoking tokens, disabling vendor remote access and cutting the business-to-DMZ link can be
  automated. Isolating operator workstations or control segments needs operator approval.
- **Takeaway:** agree plant boundaries with operations before an incident. This is a vendor's opinion, not FBI guidance.

### Industrial Cyber †
- Lists manufacturing among the targeted sectors, with risk through supplier portals and integrations.
- **Takeaway:** include supplier and partner access in scope.

### Ogun Security fact check †
- The FBI did not blame any government; attribution comes from private firms such as Microsoft and Amazon.
- The figure of about 2,250 refers to attempted sign-ins, not confirmed breaches.
- No official has linked ARTEX to recent outages.
- **Takeaway:** use careful wording in management reporting.

### Gizmodo (17 December 2026) †
- Reports attacks on US banks, citing the Wall Street Journal.
- **Takeaway:** context only; the state-involvement claims rest on unnamed sources.

## Sources

- [FBI FLASH-20261113-001, 13 November 2026 (PDF)](https://www.ic3.gov/CSA/2026/261113.pdf)
- [Microsoft: What defenders need to know about ARTEX, 25 November 2026](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)
- [Microsoft: Threat actors use agentic AI tooling to find exposed secrets, 5 November 2026](https://www.microsoft.com/en-us/security/blog/2026/11/05/threat-actors-use-agentic-ai-tooling-to-find-and-abuse-exposed-secrets/)
- [1898 & Co. advisory brief](https://1898advisories.burnsmcd.com/fbi-warns-of-threat-actors-weaponizing-the-artex-autonomous-ai-penetration-testing-framework)
- [FBI PSA I-120526-PSA, 5 December 2026](https://www.ic3.gov/PSA/2026/PSA261205) (includes the IP address list)
- [Red Tiger Security on the FBI PSA, 6 December 2026](https://www.redtigersecurity.com/advisory/fbi-artex-ai-attack-indicators)
- [Industrial Cyber: FBI warning and exposed console count](https://industrialcyber.co/industrial-cyber-attacks/fbi-warns-hackers-weaponizing-artex-ai-framework-to-automate-attacks-on-energy-manufacturing-telecom/)
- [Ogun Security: fact check of the FBI advisory](https://www.ogunsecurity.com/post/fbi-artex-advisory-ai-hacking-tool-fact-check) (developer name, removal date)
- [Gizmodo on the US bank attacks, 17 December 2026](https://gizmodo.com/u-s-bankers-rattled-by-wave-of-ai-agent-powered-self-directing-cyberattacks-2000854089)
