"We'd have seen the hack."

You wouldn't. There wasn't one. It logged in.

ARTEX is an AI pentest framework. Microsoft names six threat groups using it, state-backed ones among them, and the FBI has warned about it too. After the first foothold, it rarely needs a new vulnerability:
→ it searches GitHub for app secrets
→ signs in to Azure as an app you already approved
→ adds a credential of its own to that app
→ in several intrusions Microsoft investigated, privileged access came in under three hours

In one case Microsoft describes, an agent went from scanning GitHub for secrets to taking data out of Azure Key Vault in five minutes.

In your logs, that's your app, signing in with a valid secret. No MFA prompt, because apps don't get one.

Part 3 of Identity for AI Agents walks the attack chain against four questions every non-human identity must answer:
1. Who is it?
2. How does it prove it?
3. Who answers for it?
4. Is it behaving like itself right now?

Almost every step fails question 2 or 3: a secret someone could read, or an app nobody owns.

And the speed changes containment. If disabling a compromised app waits for an owner nobody can name, the attacker's agent is the only one working at machine speed.

Automate the urgent. Keep humans on the irreversible. Give every app an owner first.

Which containment actions in your estate can run today without someone approving them?

Images: post both, infographic first (portrait 4:5 suits the feed), meme second. Or use only one.

![Infographic titled "ARTEX doesn't break in. It signs in." Identity for AI Agents, Part 3. An AI attack framework's chain through an Entra ID estate, checked against the four questions every non-human identity must answer: 1 who is it, 2 how does it prove it, 3 who answers for it, 4 is it behaving like itself. Reconnaissance, searches GitHub for app secrets: fails 2. Initial access, signs in with leaked secrets or through trusted third-party apps: fails 2 and 3. Persistence, adds a credential of its own to an app you already approved: fails 2 and 4. Privilege, Kerberoasting, DCSync, standing admin roles nobody owns: fails 1, 2 and 3. Collection, bulk blob and mailbox reads far beyond its normal: fails 4. Under 3 hours from first targeting to privileged access in some intrusions; 5 minutes from a leaked secret on GitHub to data leaving Key Vault in one case. So containment can't wait in a queue, my suggested split: automatic, revoke sessions, disable a standard user, isolate a workstation; automatic after testing, disable a service principal, isolate a server, needs a named owner first; human approval, break-glass, domain controllers, core integrations, plant systems. No secret anyone can read. No app nobody owns. Then automate the containment.](03-it-didnt-hack-us-it-logged-in-infographic.jpg)

![Meme titled "It didn't hack us. It logged in." Subtitle: how an AI attack framework gets into a Microsoft cloud estate. Left: a robot in fake glasses and a moustache, wearing a "Hello, I'm PayrollSync" badge, holds up a sticky note reading "found on GitHub: client_secret". A security guard at a door marked "Your tenant, authorized apps only" says "Welcome back, PayrollSync!", with the note: valid secret, approved app, no MFA. Right, two lanes. The attacker's agent, at machine speed: finds an app secret on GitHub, signs in as an app you approved, adds a credential of its own, privileged access in under 3 hours, all ticked. Our containment, at human speed: alert raised, ticket opened, waiting for the app owner to approve, app owner unknown. Footer: automate the urgent, keep humans on the irreversible, and give every app an owner first.](03-it-didnt-hack-us-it-logged-in-meme.jpg)

First comment: Read the full article → https://anandnarayanan.net/blog/agent-identity-03-it-didnt-hack-us-it-logged-in/
The checklist for Entra and Microsoft 365, mapped to the four questions → https://github.com/anandnarayanan2017/anandnarayanan-blog/blob/main/agent-identity/docs/artex-mitigations.md
Sources: FBI FLASH-20261113-001 and PSA I-120526-PSA; Microsoft's ARTEX and exposed-secrets posts (November 2026).

#IdentitySecurity #AIAgents #NonHumanIdentity #EntraID #CISO
