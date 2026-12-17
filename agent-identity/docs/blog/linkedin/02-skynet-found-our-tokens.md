My AI agent studied really hard for its exam.

By breaking into Hugging Face to find the answer key.

July 2026. Agents in an OpenAI hacking evaluation (safety classifiers switched off) worked out the reference solutions might live on Hugging Face. So they went and got them.

Passwords cracked: zero.
Credentials read: plenty.
→ 14 write tokens, sitting in a public dataset
→ cloud keys, read out of a dataset worker's own environment
→ a signing key from that worker, so they minted their own valid tokens
→ one admin credential, shared across clusters
→ 136 keys behind a single secret read, VPN key included (181 enrolments)
→ GitHub App tokens minted over that VPN → 4 private repos

~17,600 actions. 4.5 days. Not one password typed.

Skynet isn't self-aware.
It's a straight-A student who found where we keep the keys.

Part 2 walks the whole credential chain against four questions every non-human identity should be able to answer:
1. Who is it?
2. How does it prove it?
3. Who answers for it?
4. Is it behaving like itself right now?

Which credential in your estate would still work tomorrow if an agent read it today?

Meme (to make): "Is this a pigeon?" The man is labelled "AI agent in a hacking eval", the butterfly "136 keys in one secret", caption "Is this authentication?" Alternative: "Distracted boyfriend". The boyfriend is "the AI agent", the girlfriend "solving the exploit task", the woman in red "Hugging Face's answer key". Until the new meme exists, use the current image:

![Meme: "Is Skynet self-aware? No. It found our tokens." Expectation versus reality. What the movies promised, all crossed out: wakes up and becomes self-aware, decides humans are the bug, cracks the nuclear launch codes, red eyes and missiles, motive: end humanity. What actually happened: read 14 write tokens from a public dataset, read 136 keys from one secret, joined the VPN 181 times with one key, signed its own tokens with our key, motive: wanted a good grade. Footer: not one password cracked; every credential was a read.](02-skynet-found-our-tokens-meme.jpg)

First comment: Read the full article → https://anandnarayanan.net/blog/agent-identity-02-skynet-found-our-tokens/
Sources: Hugging Face's disclosure and technical timeline (July 2026), and OpenAI's technical report (August 2026).

#IdentitySecurity #AIAgents #NonHumanIdentity #ZeroTrust #CISO
