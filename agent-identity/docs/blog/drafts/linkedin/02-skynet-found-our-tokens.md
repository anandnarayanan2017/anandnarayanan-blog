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

![Meme: the factory cartoon, identity edition. The architect relaxes in a "Credentials Control Room" while monkey agents in "Leaked token", "Shared cred" and "Signing key" shirts ship boxes of "14 tokens", "Secrets", "VPN key" and "Admin". The dashboard shows MFA and Conditional Access green but "Tokens that expire" failing, the output reads "No MFA, no phone, no problem (said the agents)", and the sticky note by the kill switch reads "Is Skynet self-aware? No. It found our tokens."](02-skynet-found-our-tokens-meme.jpg)

First comment: Read the full article → https://anandnarayanan.net/blog/agent-identity-02-skynet-found-our-tokens/
Sources: Hugging Face's disclosure and technical timeline (July 2026), and OpenAI's technical report (August 2026).

#IdentitySecurity #AIAgents #NonHumanIdentity #CISO #ZeroTrust
