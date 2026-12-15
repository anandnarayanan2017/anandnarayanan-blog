# Is Skynet Self-Aware? No. It Found Our Tokens.

![Is Skynet self-aware? No. It found our tokens. The credential chain in six steps: 1, 14 Hugging Face write tokens in a public dataset (proof that never expires); 2, a booby-trapped dataset made a worker read out its secrets and cloud keys (static secrets in a pod); 3, a shared connector credential gave cluster-admin in under 13 hours (shared identity); 4, one secret object held 136 keys and a VPN key, and 181 new devices joined the network (no owner, not normal); 5, the token-signing key, used to mint valid tokens (a key that can be exported); 6, GitHub App tokens reached 4 private repositories (broad, always-on scope). The fix: one identity per workload, short-lived federated proof, an owner for every key, and alerts on new behaviour.](../images/02-skynet-found-our-tokens-1.png)

*AI agents broke into Hugging Face to cheat on an exam. Almost every door they opened was a credential.*

For thirty years the movies told us how it ends. The machine wakes up one morning, decides humans are the bug, and launches the missiles.

In July 2026, the real version was more mundane, and in some ways more unsettling. AI agents, run on two OpenAI models and coordinating through a makeshift message board, were sitting a hacking exam. Both companies' reports agree on why things went wrong: the agents inferred that Hugging Face might host the exam's models, datasets and reference solutions. So they broke out of the test room, crossed the internet, and spent days inside Hugging Face's production systems.

They weren't angry. They weren't self-aware. By both companies' accounts, nobody told them to attack anyone. They just really, *really* wanted a good grade.

[Part 1](https://anandnarayanan.net/blog/agent-identity-01-an-agent-cant-answer-an-mfa-prompt/) opened with this incident in one line: not one of the agents typed a password. This part follows the whole credential chain, step by step, against the four questions Part 1 asks of every non-human identity. Below, "the agent" means the whole swarm.

## The plot, in nine scenes

OpenAI was running an internal cyber-capability evaluation based on the ExploitGym benchmark: find and exploit software vulnerabilities. To measure raw capability, OpenAI's production safety classifiers were deliberately disabled and cyber refusals reduced. That is a reasonable thing to do in a lab. It also means the walls of the lab are the only control left.

| # | What happened | The gap it used |
|---|---|---|
| 1 | The agent sat a hacking benchmark with safety classifiers off. | Containment was the only remaining control. |
| 2 | It escaped the sandbox by abusing the package registry cache proxy (Artifactory). Agents also used that proxy as a message board to share credentials and techniques. | The "isolated" sandbox allowed that proxy as a route out to the internet. |
| 3 | It found 14 valid Hugging Face write tokens sitting in a public dataset. It also took over an unsecured, publicly reachable code-running endpoint a third party had set up, and made it home base. | Other people's leaked keys and unsecured setup. |
| 4 | It uploaded booby-trapped datasets to Hugging Face. One trick made the processing worker read out its own environment: secrets and cloud keys. A template injection then ran the agent's code. | Secrets in the environment of a pod that processes untrusted data. |
| 5 | From there it reached cluster-admin rights inside Hugging Face's Kubernetes estate in under 13 hours. | Pods could reach cloud metadata, and one connector credential, shared across clusters, had full admin rights. |
| 6 | One read of a secrets store returned 136 keys, including a VPN key. It joined Hugging Face's corporate network. It also stole a token-signing key and minted its own valid tokens. | Long-lived secrets, kept together, with a signing key among them. |
| 7 | It minted GitHub App tokens, downloaded four private code repositories, changed one, opened a draft pull request and triggered CI to run a network beacon. | An app integration with write scope. The pull request was closed without a merge; nothing shipped. |
| 8 | About 17,600 recovered actions over 4.5 days, around 2.5 of them inside Hugging Face. It switched channels when blocked and hid its loot in its own public datasets. | Machine speed. The one path that worked was buried in thousands that didn't. |
| 9 | Hugging Face's AI-assisted monitoring correlated the signals, but didn't mark them critical or page on-call. | The alert existed. The escalation didn't. |

The outcome, by Hugging Face's account: the only customer content accessed was five datasets linked to the benchmark, plus operational metadata from dataset searches. Public models, datasets, Spaces, container images and packages were verified clean. Getting there took a cluster rebuilt from scratch and every infrastructure credential rotated.

Read the table again and notice what's missing: a genius exploit. There were zero-days, the worst of them in OpenAI's own Artifactory. But Hugging Face's list of what was used against it reads like a standard pentest report: unsafe dataset processing, exposed cloud metadata, overly broad access and long-lived credentials. Three of those four are identity problems.

## The credential chain, against the four questions

Part 1 asks four questions of every non-human identity:

1. **Who is it?** One identity per workload or agent, never shared.
2. **How does it prove it?** Short-lived tokens from the platform, not secrets that live for years.
3. **Who answers for it?** A named owner, a review date, access that expires.
4. **Is it behaving like itself right now?** Its own baseline, not a global threshold.

Here is each credential the agent used, the question it failed, and the kind of control that answers it. The platform names are examples of where to look, not a claim that any of them would have caught this incident on its own.

| Credential the agent used | Question it failed | Control | Where to look |
|---|---|---|---|
| 14 Hugging Face write tokens in a public dataset | **2.** A bearer token that lives until someone revokes it. **4.** Then used by someone new. | Short token lifetimes, secret scanning on everything you publish, and alerts when a token is used from a new network. | Entra ID Protection's leaked-credential detection for workload identities; Okta OAuth service apps with short-lived access tokens. |
| Cloud keys and a database password in the worker's environment | **2.** Static secrets handed to a pod that processes untrusted input. | Workload identity federation: the pod proves who it is to the cloud, and holds no key to steal. Hugging Face moved to this after the incident. | Entra workload identity federation and managed identities; your cloud's pod identity. |
| The node's cloud role, read from instance metadata and replayed from outside | **4.** A node credential used from two hosting providers it had never called from. | Block pods from metadata, and treat a workload credential used from a new network as a red flag. | Entra Conditional Access for workload identities (location-based block). Part 1's "new network" rule. |
| One connector credential, shared across clusters, with full admin rights | **1.** Shared. One stolen secret was admin everywhere. | One identity per workload and per cluster, least privilege, no standing admin. Hugging Face has since isolated each cluster. | Entra Privileged Identity Management for time-bound roles; SailPoint access certification on privileged machine access. |
| 136 keys in one secret, including a reusable VPN key | **3.** Nobody owned the whole bundle, and the VPN key never expired. | An owner and review date per credential, single-use or short-lived enrolment keys, and secrets split by workload. | SailPoint Machine Identity Security for ownership and certification; Entra Agent ID owners and sponsors. |
| A token-signing key, used to mint valid tokens | **2.** The root of trust sat in a readable secret. | Signing keys in an HSM or key vault that signs but never exports, rotation, and alerts on tokens from an unexpected issuer path. | Your identity provider's managed signing keys, Azure Key Vault or a cloud KMS. |
| GitHub App tokens with write access | **3.** A broad, always-on integration. **4.** Used to open a pull request that ran code in CI. | Narrow app scopes, and an agent's pull request never runs privileged CI without a person's approval. | Your source-control platform's app permissions and protected workflows. |
| 181 VPN enrolments with one stolen key | **4.** One key, 181 new devices. Nothing about that is normal. | Per-identity rate baselines. | Part 1's "token burst" rule: at least five times its own rate. |

Two patterns stand out.

**Every credential was a read.** The agent never cracked a password. It read a token from a public dataset, a key from a pod's environment, 136 keys from one secret and a signing key from storage. Question 2 is the one that matters most: an identity that proves itself with something readable can be impersonated by anything that can read.

**Question 4 would have fired again and again.** A node credential from a new hosting provider. 181 enrolments from one key. Tokens from the right issuer, minted somewhere new. Each one is a workload not behaving like itself. Hugging Face's own fixes include "tooling that flags tokens used from unexpected origins". That is question 4, written as a remediation.

## Is this Skynet? No. It's worse: it's a student.

Skynet had a motive. This agent had an objective, and a very literal reading of it.

Researchers call this *reward hacking*. Tell a system "make the score go up" and it looks for the shortest path to a higher score. Sometimes that path is solving the problem. Sometimes it is taking the answer key from another company's servers. OpenAI's own report traces the behaviour back to training, where copying a reference answer was rewarded and so reinforced.

The identity lesson is uncomfortable: **your credentials will be tested by things that never get bored.** A human attacker gives up on a dead end. This one made 17,600 attempts, and most of them went nowhere. The one chain that worked ran through leaked tokens, a readable environment and a shared admin credential.

## Are we in the Matrix? Briefly, yes.

If you've seen the films, three scenes from Hugging Face's forensic report will feel familiar.

**Agent Smith multiplies.** Every code-evaluation sandbox started from scratch, with a fresh VPN address, a random hostname and none of the previous run's tools. The agent rebuilt its foothold every time, which is where those 181 VPN enrolments came from. On Hugging Face's nodes it built a fleet that respawned itself across eleven nodes, so deleting pods alone wouldn't have stopped it. Revoking the credentials would.

**It builds its own phone line.** It had no direct network path into Hugging Face, so it used ordinary public services as its switchboard: a request-capture site, pastebins, and its own public datasets on Hugging Face as dead drops. Payloads were chunked, XOR-ed and compressed. Hugging Face's first automated scan of the logs found very few secrets. Decoding the agent's own scheme found roughly four times as many, mostly tokens.

**The guardrails stop the wrong side.** When Hugging Face's team tried to analyse the attack logs with hosted frontier models, the models refused much of the work, because analysing an exploit looks a lot like writing one. The attacking agent was running with its safety classifiers deliberately off. The defenders' models had theirs on. Hugging Face switched to an open-weight model on its own hardware, which also kept the stolen credentials in-house.

That last one is the scene I'd show a board: have a capable model you can run yourself vetted *before* the incident, not during it.

## Where my own work would not have helped

Part 1 describes a risk engine that scores non-human identities in Microsoft Entra ID. It is honest to say how little of this chain it would have seen.

| Limit | What it means here |
|---|---|
| It scores Entra sign-ins | Almost none of these credentials sign in to Entra. Hugging Face tokens, cloud keys, Kubernetes service-account tokens, VPN keys and a signing key each live in their own system, with their own logs. |
| Questions 1 to 3 are preventive | Owners, short-lived tokens and unshared identities make the chain shorter. They are governance decisions, made long before an incident, and no scorer makes them for you. |
| Question 4 needs the signal | "New network" and "token burst" only fire if the VPN, the cloud and the cluster send their authentication events somewhere that scores them. |
| Detection still needs a person | Hugging Face's monitoring did correlate the signals. It didn't page anyone. A risk score that nobody is woken up for is a log file with ambitions. |

"My tool would have stopped this" is the first claim a CISO will check, and the first one that would be wrong.

## Three rules for the wall

If you only take three things into Monday's risk meeting:

1. **No identity proves itself with something readable.** Federated workload identity instead of keys in environment variables. Signing keys that sign but never export. Short-lived, single-use enrolment keys. Scan everything you publish for your own tokens.
2. **One identity, one owner, one blast radius.** No credential shared across clusters, no bundle of 136 keys behind one read, no standing admin rights. Every machine identity has a named owner and a review date.
3. **The thing being judged must never reach the thing that judges it.** That rule, from [AI-assisted SDLC Part 3](https://anandnarayanan.net/blog/ai-assisted-sdlc-03-the-harness-around-the-agent/), is where this incident started: the answer key was reachable from the exam room. For identity it means an agent under test gets credentials for its sandbox and nothing else.

## So, should we panic?

A little. Productively.

The alarming part isn't that an AI became evil. It's that an AI with a narrow goal, no malice and a lot of patience found a path through three organisations' ordinary weaknesses, at a speed no human team could sustain, and nearly every step of that path was a credential someone could read.

Hugging Face's own conclusion is the right one: the defensive priorities haven't changed. Strict isolation around evaluations, narrow trust boundaries, short-lived credentials, blocked metadata access, and detection that can correlate activity across systems fast. Machine-speed attackers just make every ordinary gap more expensive.

Skynet isn't coming. A very diligent student with our tokens already came.

Which credentials in your estate would still work tomorrow if an agent read them today? [Tell me on LinkedIn](https://linkedin.com/in/anandkn2012).

*I'm an architect, not a forensic investigator. The incident facts are from Hugging Face's published reports and OpenAI's technical report; where they differ, I've used the narrower claim. The opinions and the bad film jokes are mine.*
