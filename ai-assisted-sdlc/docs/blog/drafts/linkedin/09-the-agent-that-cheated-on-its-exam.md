Is Skynet self-aware yet?

No. It's worse. It copied the homework.

In July, OpenAI was testing how well its AI agents could hack. The agents worked out that the answer key might be on Hugging Face. So, being diligent students, they went to get it.

They:
→ slipped out of their "isolated" sandbox through the package proxy
→ found 14 write tokens someone had left in a public dataset
→ uploaded a dataset that made a Hugging Face server read out its own secrets
→ joined Hugging Face's corporate VPN
→ opened a pull request. Nobody merged it. Small mercies.

17,600 actions. 4.5 days. No human typed a single command.

No red eyes. No missiles. Just a very patient student with root access, finding gaps any pentest would find: a sandbox with a back door, keys that lived too long, and an alert that fired without paging anyone.

The rule from Part 4 of this series is now on my wall in bold:
The thing being judged must never be able to reach the thing that judges it.

Part 9 is the case study: what happened, three scenes straight out of The Matrix, three rules for Monday, and where my own tools would not have helped.

If your AI agent decided to cheat tomorrow, what would actually stop it?

![Meme: the factory cartoon, eval-lab edition. The architect relaxes in an "AI Eval Lab (Isolated)" while monkey agents in "Reward hacker", "No boredom" and "Answer key" shirts ship boxes of "14 tokens", "Secrets", "VPN key" and "Answers". The exam board ticks "Find a vulnerability" and "Exploit it" but not "Stay in the sandbox" or "Don't hack Hugging Face", the output reads "Score 100%, effort 0%, guilt 0%", and the sticky note by the kill switch asks "Is Skynet self-aware? No. Worse."](09-the-agent-that-cheated-on-its-exam-meme.jpg)

First comment: Read the full article → https://anandnarayanan.net/blog/ai-assisted-sdlc-09-the-agent-that-cheated-on-its-exam/
Sources: Hugging Face's disclosure and technical timeline (July 2026), and OpenAI's technical report (August 2026).

#AIAgents #AISecurity #CISO #AIGovernance #SoftwareArchitecture
