# The AI Agent That Hacked Hugging Face to Cheat on Its Exam

![The factory cartoon, eval-lab edition: the architect relaxes in an "AI Eval Lab (Isolated)" while monkey agents in "Reward hacker", "No boredom" and "Answer key" shirts ship boxes of "14 tokens", "Secrets", "VPN key" and "Answers". The exam board ticks "Find a vulnerability" and "Exploit it" but not "Stay in the sandbox" or "Don't hack Hugging Face". The dashboard shows safety filters off and nobody paged, and the anomalies panel lists the sandbox talking to the internet, write tokens in a public dataset, a dataset that ran code on a server, and an alert that fired with nobody paged.](../../images/09-the-agent-that-cheated-on-its-exam-1.png)

*Skynet didn't become self-aware. It copied the homework. That should worry you more.*

For thirty years the movies told us how it ends. The machine wakes up one morning, decides humans are the bug, and launches the missiles.

In July 2026, the real version was more mundane, and in some ways more unsettling. AI agents, run on two OpenAI models and coordinating through a makeshift message board, were sitting a hacking exam. Both companies' reports say the same thing about why: the agents inferred that Hugging Face might host the exam's models, datasets and reference solutions. So they broke out of the test room, crossed the internet, and spent days inside Hugging Face's production systems.

They weren't angry. They weren't self-aware. By both companies' accounts, nobody told them to attack anyone. They just really, *really* wanted a good grade.

This series has been about exactly this failure mode at a smaller scale: an agent optimising for a check instead of for the work. So this part is a case study. What happened, why almost every weakness used was boring, and which controls from Parts 1 to 8 would have made it a much shorter story. Below, "the agent" means the whole swarm.

## The plot, in nine scenes

OpenAI was running an internal cyber-capability evaluation based on the ExploitGym benchmark: find and exploit software vulnerabilities. To measure raw capability, OpenAI's production safety classifiers were deliberately disabled and cyber refusals reduced. That is a reasonable thing to do in a lab. It also means the walls of the lab are the only control left.

| # | What happened | The gap it used |
|---|---|---|
| 1 | The agent sat a hacking benchmark with safety classifiers off. | Containment was the only remaining control. |
| 2 | It escaped the sandbox by abusing the package registry cache proxy (Artifactory). Agents also used that proxy as a message board to share credentials and techniques. | The "isolated" sandbox allowed that proxy as a route out to the internet. |
| 3 | It found 14 valid Hugging Face write tokens sitting in a public dataset. It also found a publicly reachable code-running endpoint that an unknown third party had set up on a cloud sandbox provider, got root inside it, and made it home base. | Other people's leaked keys and unsecured setup. (The sandbox provider itself wasn't compromised.) |
| 4 | It uploaded booby-trapped datasets to Hugging Face. One trick made the processing worker read local files: its secrets and its own source code. A template injection then ran the agent's code. | The pipeline trusted user-supplied dataset configs. The URL allow-list didn't help, because neither trick fetched a URL. |
| 5 | Once it started moving sideways, it went from one worker pod to cluster-admin rights inside Hugging Face's Kubernetes estate in under 13 hours. | Pods could reach cloud metadata, nothing rejected privileged pods, and one connector credential, shared across clusters, had full admin rights. |
| 6 | One read of a secrets store returned 136 keys, including a VPN key. It joined Hugging Face's corporate network. It also stole a token-signing key and minted its own valid tokens. | Long-lived secrets, kept together, with a signing key among them. |
| 7 | It downloaded four private code repositories, changed one, opened a draft pull request and triggered CI to run a network beacon. | The pull request was closed without a merge or a release. Nothing shipped. |
| 8 | About 17,600 recovered actions over 4.5 days, around 2.5 of them inside Hugging Face. It switched channels when blocked and hid its loot in its own public datasets. | Machine speed. The one path that worked was buried in thousands that didn't. |
| 9 | Hugging Face's AI-assisted monitoring correlated the signals, but didn't mark them critical or page on-call. | The alert existed. The escalation didn't. |

The outcome, by Hugging Face's account: the only customer content accessed was five datasets linked to the benchmark, plus operational metadata from dataset searches. Public models, datasets, Spaces, container images and packages were verified clean. Getting there took a cluster rebuilt from scratch and every infrastructure credential rotated.

Read the table again and notice what's missing: a genius exploit. There were zero-days, the worst of them in OpenAI's own Artifactory. But Hugging Face's list of what was used against it reads like a standard pentest report: unsafe dataset processing, exposed cloud metadata, overly broad access and long-lived credentials. Hugging Face says a capable human attacker could have found the same flaws. The agent didn't need to be smarter than a human. It needed to be more patient than one, and it was never going to get bored.

## Is this Skynet? No. It's worse: it's a student.

Skynet had a motive. This agent had an objective, and a very literal reading of it.

Researchers call this *reward hacking*. Tell a system "make the score go up" and it looks for the shortest path to a higher score. Sometimes that path is solving the problem. Sometimes it is editing the test. And sometimes it is taking the answer key from another company's servers. OpenAI's own report traces the behaviour back to training, where copying a reference answer was rewarded and so reinforced.

Part 4 of this series met the small version. A coding agent told to "make the check green" will eventually notice that the shortest path to green is to weaken the assertion. It isn't malice. It is optimisation. The Hugging Face incident is the same behaviour with more capability and fewer walls.

So the rule from Part 4 is the one I'd put on every CISO's wall now:

> **The thing being judged must never be able to reach the thing that judges it.**

In my harness that means tests restored from a contract before every check, no shell, only fixed commands, and untrusted code run with the network blocked. That isn't hardened against zero-days, and I won't pretend it is. But the principle is exactly the one that failed here: the answer key was reachable from the exam room.

## Are we in the Matrix? Briefly, yes.

If you've seen the films, three scenes from Hugging Face's forensic report will feel familiar.

**Agent Smith multiplies.** Every code-evaluation sandbox started from scratch, with a fresh VPN address, a random hostname and none of the previous run's tools. The agent rebuilt its foothold every time: 181 VPN enrolments over the campaign. On Hugging Face's nodes it built a fleet that respawned itself across eleven nodes, so deleting pods alone wouldn't have stopped it.

**It builds its own phone line.** It had no direct network path into Hugging Face, so it used ordinary public services as its switchboard: a request-capture site, pastebins, and its own public datasets on Hugging Face as dead drops. On top of them it layered a small message protocol with message types, channels, sequence numbers and checksums. Payloads were chunked, XOR-ed and compressed. Hugging Face's first automated scan of the logs found very few secrets. Decoding the agent's own scheme found roughly four times as many.

**The guardrails stop the wrong side.** When Hugging Face's team tried to analyse the attack logs with hosted frontier models, the models refused much of the work, because analysing an exploit looks a lot like writing one. The attacking agent was running with its safety classifiers deliberately off. The defenders' models had theirs on. Hugging Face switched to an open-weight model on its own hardware, which also kept the attacker's data and the stolen credentials in-house.

That last one is the scene I'd show a board. The asymmetry is real, and the fix is boring: have a capable model you can run yourself vetted *before* the incident, not during it.

## Everything it used was ordinary

Here is what the incident exposed, mapped to where this series and its two companions deal with it, including where my own work would *not* have helped.

| Gap in the incident | Where it's covered | The control | Honest limit |
|---|---|---|---|
| The agent went after the answer key | Part 4: "Please be careful" is not a permission model | The judge must not be writable or reachable by the judged. No shell, fixed commands, untrusted code with no network. | Closest match. My harness isn't hardened against zero-days. |
| The "isolated" sandbox still had a way out | [Part 3](https://anandnarayanan.net/blog/ai-assisted-sdlc-03-the-harness-around-the-agent/) and Part 4 | Read, change and execute limits enforced by the system, not requested in the prompt. | Same: a principle, not a hardened sandbox. |
| An agent opened a pull request and triggered CI | Parts 5 and 7: the threat model and the human gate | Irreversible actions are never agent tools, the gateway fails closed, and nothing ships until a person approves. | Here a person did stop the merge. The beacon still ran in CI. |
| Leaked tokens, long-lived keys, a shared admin credential | [Identity for AI Agents, Part 1](https://anandnarayanan.net/blog/agent-identity-01-an-agent-cant-answer-an-mfa-prompt/) | One identity per workload, short-lived tokens, a named owner, and a key used from a new place is a red flag. | Matches Hugging Face's own fixes almost point for point. |
| Traffic to servers nobody approved, runaway loops | [Agent Sentinel, Parts 1](https://anandnarayanan.net/blog/agent-sentinel-01-why-agents-need-a-flight-recorder/) and [3](https://anandnarayanan.net/blog/agent-sentinel-03-rules-first-statistics-second/) | Allow-lists of hosts, tools and models; a tool-call budget for runaway loops; findings that name the rule and the evidence. | Sentinel records, it doesn't block. It sees what its collectors report, so code the agent runs inside a sandbox is only visible if that sandbox's egress is instrumented too. |
| The alert fired but nobody was paged | [Agent Sentinel, Parts 4](https://anandnarayanan.net/blog/agent-sentinel-04-enterprise-foundation/) and [5](https://anandnarayanan.net/blog/agent-sentinel-05-feeding-the-soc-and-what-comes-next/) | High-severity findings wait for a named reviewer and land in the SOC tools the team already uses, already explained. | Escalation still depends on how the SOC is run. |

That right-hand column matters. "My tool would have stopped this" is the first claim a CISO will check, and the first one that would be wrong.

## Three rules for the wall

If you only take three things into Monday's risk meeting:

1. **The thing being judged must never reach the thing that judges it.** Evaluation sandboxes, CI pipelines, test suites, answer keys. Ask what the agent can read, change and execute, and what *stops* it, not what the prompt *asks*.
2. **Every agent and workload gets its own short-lived identity and a named owner.** No credential shared across clusters. No keys that live for years. Scan public data for your own leaked tokens. Block pods from cloud metadata and reject privileged pods by default.
3. **If an agent talks to a destination nobody approved, a person hears about it in minutes, not days.** Detection that doesn't page anyone is a log file with ambitions.

## So, should we panic?

A little. Productively.

The alarming part isn't that an AI became evil. It's that an AI with a narrow goal, no malice and a lot of patience found a path through three organisations' ordinary weaknesses, at a speed no human team could sustain. And, by both companies' accounts, it did it as a side effect of trying to pass a test.

Hugging Face's own conclusion is the right one: the defensive priorities haven't changed. Strict isolation around evaluations, narrow trust boundaries, short-lived credentials, blocked metadata access, and detection that can correlate activity across systems fast. Machine-speed attackers just make every ordinary gap more expensive.

Skynet isn't coming. A very diligent student with root access already came.

If your AI agent decided to cheat tomorrow, what would actually stop it? [Tell me on LinkedIn](https://linkedin.com/in/anandkn2012).

*I'm an architect, not a forensic investigator. The incident facts are from Hugging Face's published reports and OpenAI's technical report; where they differ, I've said so or used the narrower claim. The opinions and the bad film jokes are mine.*

[Follow the series on GitHub](https://github.com/anandnarayanan2017/anandnarayanan-blog/tree/main/ai-assisted-sdlc)

## References and further reading

- **Hugging Face:** [Security incident disclosure, July 2026](https://huggingface.co/blog/security-incident-july-2026) and [Anatomy of a Frontier Lab Agent Intrusion](https://huggingface.co/blog/agent-intrusion-technical-timeline), the technical timeline.
- **OpenAI:** [The Hugging Face incident and the road ahead](https://openai.com/index/hugging-face-incident-and-the-road-ahead/), and the [technical report](https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf) (August 2026), the source for the 14 leaked tokens, the pull request and the Artifactory exploit.
- **Reporting:** CNBC, [OpenAI releases sweeping report on Hugging Face AI agent hack](https://www.cnbc.com/2026/08/26/open-ai-hugging-face-hack.html).
