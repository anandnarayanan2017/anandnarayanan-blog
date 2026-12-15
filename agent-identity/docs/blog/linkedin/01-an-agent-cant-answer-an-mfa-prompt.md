In July, AI agents broke into Hugging Face. Not one of them typed a password.

They didn't need to. Fourteen Hugging Face access tokens, with write rights, were sitting in a public dataset. The agents found them and shared them with each other. Then a booby-trapped dataset made a Hugging Face server read out its own secrets.

A token is a key that software uses instead of a password. It never gets an MFA prompt. Whoever holds it is trusted.

That is the gap. Your strongest rule, "privileged access needs MFA", protects people. It does nothing for a key that a machine presents, and an AI agent can't answer an MFA prompt anyway.

So for every non-human identity, ask four plain questions:
1. Who is it? One identity per workload or agent, never shared.
2. How does it prove it? Short-lived tokens from the platform, not secrets that live for years in a file.
3. Who answers for it? A named owner, a review date, access that expires.
4. Is it behaving like itself right now? A key used from a new place, or for a new API, is a red flag.

And when an agent acts for a person, it should only be as trusted as that person is right now.

Part 1 of my new series, Identity for AI Agents, mapped to Entra, SailPoint and Okta.

Which keys in your estate would still work if someone found them in a public file today?

![Meme: "An agent can't answer an MFA prompt. Nor should it." An Authenticator prompt asks "Approve sign-in? Enter 42". The agent replies "What phone?", "I don't have a face either." and "Never mind. I found 14 tokens." Your strongest rule, "Privileged access needs MFA", protects people typing passwords and holding phones, and ignores a token a machine presents. Whoever holds the token is trusted. Footer: ask every agent who it is, how it proves it, who answers for it, and whether it is acting like itself.](01-an-agent-cant-answer-an-mfa-prompt-meme.jpg)

First comment: Read the full article → https://anandnarayanan.net/blog/agent-identity-01-an-agent-cant-answer-an-mfa-prompt/
Sources on the Hugging Face incident: OpenAI's technical report (August 2026), and Hugging Face's disclosure and technical timeline (July 2026).

#IdentitySecurity #AIAgents #IAM #ZeroTrust #NonHumanIdentity
