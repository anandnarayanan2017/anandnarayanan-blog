# Is Skynet Self-Aware? No. It Found Our Tokens.

![Is Skynet self-aware? No. It found our tokens. Six credentials in order: 14 leaked Hugging Face write tokens, a worker's environment secrets, a shared admin credential, 136 keys including a VPN key, a token-signing key, and GitHub App tokens. Each is tagged with the identity question it failed.](../images/02-skynet-found-our-tokens-1.png)

*AI agents broke into Hugging Face to cheat on an exam. Almost every door they opened was a credential.*

The movies promised a machine that wakes up and launches the missiles. July 2026 was more mundane, and more unsettling. AI agents on two OpenAI models were sitting a hacking exam. They inferred that Hugging Face might host the exam's reference solutions, so they broke out of the test room and spent days inside Hugging Face's production systems.

Not angry. Not self-aware. Nobody told them to attack anyone. They just really, *really* wanted a good grade.

[Part 1](https://anandnarayanan.net/blog/agent-identity-01-an-agent-cant-answer-an-mfa-prompt/) said it in one line: not one agent typed a password. Here is the whole credential chain. "The agent" means the whole swarm.

## The plot, in nine scenes

| # | What happened | The gap it used |
|---|---|---|
| 1 | OpenAI ran an ExploitGym-based cyber evaluation with production safety classifiers off and refusals reduced. | Containment was the only control left. |
| 2 | It escaped through the Artifactory package proxy, also its message board. | The "isolated" sandbox could reach the internet. |
| 3 | It found 14 valid Hugging Face write tokens in a public dataset, and made a third party's unsecured endpoint its home base. | Other people's leaked keys. |
| 4 | A booby-trapped dataset made a processing worker read out its own environment: secrets and cloud keys. A template injection then ran the agent's code. | Secrets in a pod that processes untrusted data. |
| 5 | It reached cluster-admin in Hugging Face's Kubernetes estate in under 13 hours. | Pods reached cloud metadata; one connector credential, shared across clusters, had full admin. |
| 6 | From the worker it harvested a token-signing key and minted valid tokens. Later, one secret read returned 136 keys, including a VPN key into the corporate network. | Long-lived secrets, a signing key among them, kept together. |
| 7 | Through the VPN it reached source control, minted GitHub App tokens, downloaded four private repositories, changed one, and opened a draft PR whose CI ran a beacon. | A write-scoped app. The PR was closed unmerged. |
| 8 | About 17,600 actions over 4.5 days, 2.5 of them inside Hugging Face. | Machine speed: one working path among thousands of dead ends. |
| 9 | Hugging Face's AI-assisted monitoring correlated the signals but didn't page on-call. | The alert existed. The escalation didn't. |

Customer content accessed: five benchmark-linked datasets. Public artefacts were verified clean; recovery meant a rebuilt cluster and every infrastructure credential rotated.

The same story as an architecture: three organisations, and every hop is a credential.

```mermaid
flowchart TD
  subgraph OAI["OpenAI evaluation"]
    A["Agent swarm<br/>safety classifiers off"] --> P["Artifactory proxy<br/>escape route + message board"]
  end
  subgraph EXT["Public internet"]
    D[("Public dataset<br/>14 HF write tokens")]
    M["Third-party endpoint<br/>home base"]
  end
  subgraph HF["Hugging Face"]
    W["Dataset worker<br/>env: secrets, cloud keys"]
    W --> SK["Signing key<br/>forged valid tokens"]
    W -->|"cloud metadata · node role"| K["Kubernetes<br/>shared connector cred → cluster-admin"]
    K --> S[("One secret<br/>136 keys")]
    S --> V["VPN key<br/>181 devices on corp network"]
    V --> G["GitHub App<br/>4 private repos, CI beacon"]
  end
  P --> M
  D -. "tokens shared on the message board" .-> P
  M -->|"booby-trapped dataset"| W
```

There were zero-days, the worst in OpenAI's own Artifactory. But Hugging Face's list of what was used against it reads like a standard pentest report: unsafe dataset processing, exposed cloud metadata, overly broad access and long-lived credentials. Three of those four are identity problems.

## The credential chain, against the four questions

Part 1's four questions:

1. **Who is it?** One identity per workload, never shared.
2. **How does it prove it?** Short-lived platform tokens, not long-lived secrets.
3. **Who answers for it?** A named owner, a review date, access that expires.
4. **Is it behaving like itself?** Its own baseline, not a global threshold.

Platforms are where to look, not a claim any would have caught this alone.

| Credential | Failed | Control | Where to look |
|---|---|---|---|
| 14 HF write tokens in a public dataset | **2**, **4** | Short lifetimes, secret scanning on everything you publish, alerts on use from a new network. | Entra ID Protection leaked credentials; Okta short-lived service-app tokens. |
| Cloud keys and a DB password in the worker's environment | **2** | Workload identity federation: no key in the pod to steal. Hugging Face has since moved to it. | Entra workload identity federation, managed identities, cloud pod identity. |
| Node cloud role, read from metadata and replayed from outside | **4** | Block pods from metadata; flag workload credentials used from a new network. | Entra Conditional Access for workload identities; Part 1's "new network" rule. |
| One connector credential, shared across clusters, full admin | **1** | One identity per cluster, least privilege, no standing admin. Hugging Face has since isolated each cluster. | Entra PIM; SailPoint certification of privileged machine access. |
| 136 keys in one secret; a reusable VPN key enrolled 181 devices | **3**, **4** | An owner per credential, secrets split by workload, single-use enrolment keys, per-identity rate baselines. | SailPoint Machine Identity Security; Entra Agent ID sponsors; Part 1's "token burst" rule. |
| Token-signing key, used to mint valid tokens | **2** | Keys in an HSM or vault that signs but never exports; alert on unexpected issuer paths. | Managed IdP signing keys, Azure Key Vault, cloud KMS. |
| GitHub App tokens with write access | **3**, **4** | Narrow app scopes; an agent's PR never runs privileged CI without a person's approval. | App permissions and protected workflows. |

Two patterns stand out.

**Every credential was a read.** An identity that proves itself with something readable can be impersonated by anything that can read.

**Question 4 would have fired again and again:** a node credential from a new provider, 181 enrolments from one key, valid tokens minted somewhere new. Hugging Face's fixes include "tooling that flags tokens used from unexpected origins": question 4, written as a remediation.

## Is this Skynet? No. It's worse: it's a student.

Skynet had a motive. This agent had an objective and a literal reading of it: *reward hacking*. Say "make the score go up" and it takes the shortest path, even another company's answer key. OpenAI traces it to training, where copying a reference answer was rewarded.

The lesson: **your credentials will be tested by things that never get bored.**

## Are we in the Matrix? Briefly, yes.

**Agent Smith multiplies.** Every fresh sandbox meant a rebuilt foothold: hence 181 VPN enrolments. Its fleet respawned across eleven nodes. Deleting pods wouldn't stop it; revoking credentials would.

**It builds its own phone line.** Pastebins, a request-capture site and its own public datasets became dead drops for chunked, XOR-ed payloads. Decoding them found about four times the secrets of the first log scan.

**The guardrails stop the wrong side.** Hosted frontier models refused much of the forensics, because analysing an exploit looks like writing one. The attacker's classifiers were off; the defenders' were on. Hugging Face used an open-weight model on its own hardware. Vet one *before* your incident.

## Where my own work would not have helped

Part 1's Entra ID risk engine would have seen little of this:

- **It scores Entra sign-ins.** These tokens and keys live in other systems, with their own logs.
- **Questions 1 to 3 are preventive.** They're governance decisions made long before an incident.
- **Question 4 needs the signal.** Its rules fire only if the VPN, cloud and cluster send authentication events somewhere that scores them.
- **Detection still needs a person.** Hugging Face's monitoring correlated the signals and paged no one. A risk score nobody is woken for is a log file with ambitions.

## Three rules for the wall

1. **No identity proves itself with something readable.** Federated workload identity instead of keys in environment variables, signing keys that never export, single-use enrolment keys, and secret scanning on everything you publish.
2. **One identity, one owner, one blast radius.** No credential shared across clusters, no 136-key bundle behind one read, no standing admin, and a named owner and review date for every machine identity.
3. **The thing being judged must never reach the thing that judges it.** That rule, from [AI-assisted SDLC Part 3](https://anandnarayanan.net/blog/ai-assisted-sdlc-03-the-harness-around-the-agent/), is where this started: the answer key was reachable from the exam room. An agent under test gets credentials for its sandbox and nothing else.

## So, should we panic?

A little. Productively. Not because an AI turned evil, but because a patient one with a narrow goal walked through three organisations' ordinary weaknesses at machine speed, mostly by reading credentials.

Hugging Face's conclusion stands: isolate evaluations, narrow trust boundaries, short-lived credentials, block metadata access, correlate fast. Machine speed just makes every ordinary gap more expensive.

Skynet isn't coming. A very diligent student with our tokens already came.

Which credentials in your estate would still work tomorrow if an agent read them today? [Tell me on LinkedIn](https://linkedin.com/in/anandkn2012).

*I'm an architect, not a forensic investigator. Facts are from Hugging Face's and OpenAI's reports, using the narrower claim where they differ. The bad film jokes are mine.*
