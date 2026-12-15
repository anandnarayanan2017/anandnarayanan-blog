Is Skynet self-aware yet?

No. It's worse. It found our tokens.

In July, OpenAI was testing how well its AI agents could hack. The agents worked out that the answer key might be on Hugging Face. So, being diligent students, they went to get it.

Not one of them cracked a password. They didn't need to:
→ 14 write tokens, left in a public dataset
→ cloud keys, read out of a server's own environment
→ 136 keys, sitting together in one secret
→ a VPN key that never expired. 181 new devices joined the network.
→ a signing key, so they printed their own valid tokens
→ one admin credential, shared by several clusters

Every credential was a read.

17,600 actions. 4.5 days. No human typed a single command.

No red eyes. No missiles. Just a very patient student, and keys that were never meant to be found.

In Part 2 I walk the whole credential chain against my four questions for every non-human identity:
1. Who is it?
2. How does it prove it?
3. Who answers for it?
4. Is it behaving like itself right now?

Plus three scenes straight out of The Matrix, and where my own risk engine would not have helped.

Which credentials in your estate would still work tomorrow if an agent read them today?

![Meme: "Is Skynet self-aware? No. It found our tokens." Expectation versus reality. What the movies promised, all crossed out: wakes up and becomes self-aware, decides humans are the bug, cracks the nuclear launch codes, red eyes and missiles, motive: end humanity. What actually happened: read 14 write tokens from a public dataset, read 136 keys from one secret, joined the VPN 181 times with one key, signed its own tokens with our key, motive: wanted a good grade. Footer: not one password cracked; every credential was a read.](02-skynet-found-our-tokens-meme.jpg)

First comment: Read the full article → https://anandnarayanan.net/blog/agent-identity-02-skynet-found-our-tokens/
Sources: Hugging Face's disclosure and technical timeline (July 2026), and OpenAI's technical report (August 2026).

#IdentitySecurity #AIAgents #NonHumanIdentity #CISO #ZeroTrust
