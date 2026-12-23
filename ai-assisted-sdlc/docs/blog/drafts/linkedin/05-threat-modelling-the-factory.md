My coding agent has no tools.
It returns files. The harness decides what happens to them.

That is a big part of what keeps it contained. An agent that can only return text can't do much with a bad idea.

The next step for any "agentic SDLC" is tools: open a pull request, read CI logs, look at the ticket. In 2026 those arrive through MCP servers.

So before building the gateway that hands them out, I threat-modelled the whole factory.
STRIDE per element. Each abuse case mapped to MITRE ATLAS and the OWASP LLM and Agentic Top 10s.

Nine trust boundaries. Fifteen abuse cases. 31 controls:
→ 11 built
→ 7 partly built
→ 11 planned, nearly all at the gateway
→ 2 open gaps, written down

My first draft said 16 built. Then I ran the harness against its own claims, and five did less than their names said.

Five decisions it forced before any gateway code:
1. Rules decide what is blocked, not a model score.
2. Fail closed: if the gateway can't decide, the run pauses.
3. Irreversible actions (merge, deploy, change a secret) are not agent tools at all.
4. Every allow and every refusal is evidence, kept outside the harness.
5. Start narrow and widen with evidence.

The uncomfortable one: a poisoned ticket can still smuggle a harmful change through if no test describes the harm. That is a specification problem, not a prompt problem.

Which boundary in your agent setup has the most arrows and the fewest controls?

Part 5 of 8 on engineering with AI agents.

First comment: Read the full article → https://anandnarayanan.net/blog/ai-assisted-sdlc-05-threat-modelling-the-factory/

#AIAgents #ThreatModeling #MCP #OWASP #AISecurity #SoftwareArchitecture
