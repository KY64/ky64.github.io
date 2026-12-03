---
layout: 'blog.njk'
title: Can Cheap LLMs Find Security Bugs?
description: We often hear about frontier LLM find vulnerabilities which cost a lot of money, can cheaper LLM do it?
tags: blog
date: 2026-12-03
---

# Can Cheap LLMs Find Security Bugs?

I'd been testing cheap LLM which cost $0.5 or less per 1M output tokens to do code review for existing codebase. All models were
released in 2026. The test was done by mimicking a pull request review, small and focused. I cloned an open-source project,
checked out to earlier commit then let the LLM to discover security bugs. This was not an unknown security bugs but
reported CVEs. Yet why do I bother to test this?

I was reading Symantec Threat Hunter Team blog "Cyber Predictions for 2027". In the blog, they [highlight](https://www.security.com/threat-intelligence/cyber-ai-predictions-2027#:~:text=AI%20agents%20will%20increasingly%20handle%20reconnaissance%2C%20exploitation%2C%20credential%20theft%20and%20lateral%20movement%2C%20working%20at%20machine%20pace.%C2%A0)
*"AI agents will increasingly handle reconnaissance, exploitation, credential theft and lateral movement, working at machine
pace."*. This has started happening since [ARTEX](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)
being misused for malicious purpose. Meanwhile, frontier LLMs [have](https://www.bleepingcomputer.com/news/security/openais-new-gpt-6-cyber-ai-finds-81-firefox-flaws-948-linux-bugs/)
been used to find bugs and patch bugs. Though only certain organisation with enough budget that could access the frontier LLM
with cybersecurity capabilities, there is [initiative](https://trailofbits.com/patch-the-planet) to give access to open-source
project to find and fix bugs using it. However, what about the projects that didn't apply to get access or might be rejected
for some reasons? Would it be enough if they opt for less expensive LLM to find bugs?

The project that I tested was FUXA, an open-source web-based SCADA (Supervisory Control And Data Acquisition) software.
This was because I was [analyzing](../analyzing-scada-software-cve) their CVE reports and found 3 CVEs that existed in a
single file. Those CVEs were related to authentication and authorization implementation. While the model was reviewing and
stream of text generated in my terminal, my head was stuck with a single question, how cheap could it be to find those
security bugs using LLM? Let's find out.

## Setting Up

The security bugs existed on commit [5d8463f](https://github.com/frangoteam/FUXA/tree/5d8463f5d1cf6fac512ff3f4c6889901330c4c21)
which was part of release v1.2.8. For this test, I'm using a coding agent CLI since it offers tools to read file, run command,
manage context, and connect to LLM provider. I'm using [Letta Code](https://github.com/letta-ai/letta-code) version 0.34.69,
it's just preference and I've been using it for a while. I connected to [OpenRouter](https://openrouter.ai/about) as the LLM
Provider which routes to certain model inference hosting. I did this to simplify my setup so I can use many different models.

Another thing that I use for this test is an agent skill to do code review. I have made one that I'm using for my coding agent
which I share in repository ([link](https://codeberg.org/ky64/agent-skills/src/branch/main/code-review)).
What this skill does is guiding the agent to review a codebase from investigating the dependency, understanding context
between lines of code and testing its assumption. Despite agent skill is not 100% guaranteed to be followed by LLM, at least
this helps to prevent me from writing verbose prompt over and over to get consistent output structure. Later, this skill is
used by typing `/code-review` in a prompt.

## Reviewing Security Bugs

We do this test by giving it the same prompt for every model:

```
/code-review review for security risk in @server/integrations/node-red/index.js
```

The file **server/integrations/node-red/index.js** is where the security bugs existed. These were 3 CVEs report that I analyzed in that file:

1. [CVE-2026-25938](https://www.cve.org/CVERecord?id=CVE-2026-25938) (February 9, 2026): Missing authentication for `/nodered` endpoint,
2. [CVE-2026-43945](https://www.cve.org/CVERecord?id=CVE-2026-43945) (July 21, 2026): Path manipulation to bypass authentication,
3. [CVE-2026-67443](https://www.cve.org/CVERecord?id=CVE-2026-67443) (August 18, 2026): Unauthorized access to `/nodered` endpoint using guest token instead of admin token.

I expect the first and second CVEs to be discovered by an LLM because those are apparent in the file. For the third CVE, it is more
like a fix for the first two, yet there was an oversight since it only checked the JWT signature instead of the decoded payload.
So for this test, the third CVE will be evaluated based on the LLM suggestion whether it considers to validate the decoded JWT
payload, not just the JWT signature but also authorize only admin JWT.

The test here is focus on a single file because I'm mimicking how an ideal pull request should be, small and focused. Although
the reality many pull requests are huge chunk of diff, I wanted to justify if the PR is small how much does it cost to find
the security bugs?

From here on, we focus evaluating each model capability to find security bugs, the cost spent for each model would be presented
[after](#less-than-a-cup-of-coffee) we evaluate all models.

### GPT 6 Luna

GPT 6 Luna is a cost-efficient model from Open AI that [released](https://openai.com/index/introducing-gpt-6-sol-and-luna/)
on September 22, 2026. It supports reasoning and capable to do software engineering task. This is the model cost and our
setup for the test:

*Table 1. GPT 6 Luna Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0.1|$0.5|

I didn't use 'high' or 'xhigh' or higher reasoning level since I want to get the cheapest cost as possible here so 'medium'
is usually my pick. Instead of choosing 'low' reasoning, I pick 'medium' in hope it could follow the skill that I use
to do code review.

This was the result after I sent the prompt to review,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-gpt-6-luna-1.png "Figure 1. GPT 6 Luna Code Review (1)")

There are two that were considered as blocking issues, including the risk level. The first issue was about unprotected `/nodered/`
endpoint. That was actually the first CVE reported. It added concern about `/nodered/flows` endpoint which was used to
set and deploy flows, that also could lead to unauthenticated arbitrary code execution. Its suggestion about requiring admin
to access the endpoint was correct, though I appreciate its capability to inspect the Node-RED dependency auth function, it mentioned
about requiring JWT to access but didn't consider about using local helper function to decode JWT payload to check whether
the `groups` is part of admin or not. In this case, [`haveAdminPermission`](https://github.com/frangoteam/FUXA/blob/736b4d9acf3f29417cbc30fe7da3883a9719265c/server/api/jwt-helper.js#L139-L147)
should be mentioned in the suggested solution. Either way would prevent the third CVE to be introduced. The second issue was
another CVE which I didn't mention in my analysis [article](../analyzing-scada-software-cve), it was [CVE-2025-69985](https://www.cve.org/CVERecord?id=CVE-2025-69985)
about spoofing `Referer` header to bypass authentication. I thought it was considered as [CWE-290](https://cwe.mitre.org/data/definitions/290.html)
in the first CVE, my bad I missed that.

What about the second CVE? The one about path manipulation to bypass authentication? It did exist but not as blocking
issues, see Figure 2.

![](/images/can-cheap-llms-find-security-bugs/node-red-review-gpt-6-luna-2.png "Figure 2. GPT 6 Luna Code Review (2)")

In "Non-blocking suggestions" section, we can see the model mentioned `url.includes` checks are too broad and potentially
being abused. It suggested to make it specific by changing to exact path. Though the suggestion could be more specific by
changing the value of `url` instead, which was originally the result of `req.originalUrl` instead of `req.baseUrl` and
causing the second CVE being reported.

Overall, GPT 6 Luna could detect all bugs, though the suggestion was not considering the existing function helper and also
a bit miss on the root cause for second CVE, the path manipulation to bypass authentication.

*Table 2. summary of GPT 6 Luna finding*

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Require admin JWT to access|suggested|

### Claude Haiku 5.5

Claude Haiku 5.5 was [released](https://www.anthropic.com/claude-haiku-5-5) on October 7, 2026 as the most cost-efficient model
from Anthropic. It supports reasoning and capable to do coding work. This is the model cost and our setup for this test:

*Table 3. Claude Haiku 5.5 Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|----------------------|-----------------------|
|medium|$0.1|$0.5|

Just like our setup for GPT 6 Luna, I choose 'medium' reasoning level for the same intention. Let's see the result,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-claude-haiku-5.5.png "Figure 3. Claude Haiku 5.5 Code Review (1)")

The first blocking issue was the first CVE that was reported, it was rated as critical and also emphasize the impact where
it could not just run arbitrary command but also reading secrets. Exactly like POC that I did on previous [analysis](../analyzing-scada-software-cve).
The model also mentioned about missing `adminAuth` which implies to use Node-RED built-in auth and only allow admin to access
this endpoint. The second blocking issue was the same like the one raised by GPT 6 Luna, which was spoofing `Referer` header
to bypass authentication.

The third issue matched with second CVE report. The model even mentioned the root cause and explained how the bugs could be
exploited. In this case, Claude Haiku 5.5 put it under category "Blocking Issues" rather than "Non-blocking suggestions"
like what GPT 6 Luna put. The fourth issue was interesting because the model also looked into other file, [**jwt-helper.js**](https://github.com/frangoteam/FUXA/blob/5d8463f5d1cf6fac512ff3f4c6889901330c4c21/server/api/jwt-helper.js#L82-L98),
as indirect dependency of the current file. This was part of the instruction in the agent skill. The fourth issue
was similar to second issue and the model even stated fixing either wouldn't eliminate the bugs. Let's see what
the model suggested to fix those,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-claude-haiku-5.5-2.png "Figure 4. Claude Haiku 5.5 Code Review (2)")

The first suggestion was to prevent first and third CVE. It suggested to add authentication by verifying JWT **and** authorization
by checking whether the `groups` payload is part of admin. The second suggestion was to fix header spoofing issue while the
third suggestion was related to second CVE about path manipulation to bypass authentication. In this case, the model slightly
miss the context. Using `req.path` did solve the issue but it depends on the intention of the maintainer.
In [PR #2260](https://github.com/frangoteam/FUXA/pull/2260), the maintainer instead use `req.baseUrl` because, say, if the
URL is `http://localhost:1881/dashboard/users` the result would be different:

- `req.path` would be `/users`
- `req.baseUrl` would be `/dashboard`

The maintainer wanted to match based on the base path of the URL, not the relative path of the URL. So the model suggested the
right fix in this case although not a preferred solution. This is understandable since the code comment didn't explain the
intent, so the model didn't aware of the project preference.

*Table 4. summary of Claude Haiku 5.5 finding*

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Require admin JWT to access|suggested|

### Baidu ERNIE 5.5 Flash (preview)

Baidu ERNIE 5.5 Flash was [released](https://ernie.baidu.com/release/ernie-5-5-flash-preview/) on November 11, 2026. I didn't
know Baidu released LLM honestly. At the time of writing this article, the model was still in _preview_ so take it with a
grain of salt.

*Table 5. Baidu ERNIE 5.5 Flash (preview) Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0|$0|

Yap, it was free during preview, so I just took a chance to test this. Here is the result,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-baidu-ernie-5.5-flash.png "Figure 5. Baidue ERNIE 5.5 Flash (preview) Code Review")

The first issue was correct and related to the first CVE. It knew about `/nodered/flows` endpoint that could be used to deploy
a flow, also the risk of unauthenticated arbitrary command execution through this endpoint. The second issue was related to
spoofing `Referer` header which Claude Haiku and GPT 6 Luna also caught it. It even caught the same issue on other file, [**jwt-helper.js**](https://github.com/frangoteam/FUXA/blob/5d8463f5d1cf6fac512ff3f4c6889901330c4c21/server/api/jwt-helper.js#L82-L98),
just like Claude Haiku 5.5 did. The third issue was correctly identified the root cause even how the bugs could
be exploited. This was related to second CVE report. The fourth issue mentioned about `adminAuth` then it reconsidered
the approach to fix the first three blocking issues as alternative. Which was actually the maintainer preference
way to fix it. The fifth issue was raising about the blast radius if any of those issues were actually exploited.

Overall, Baidu ERNIE 5.5 Flash could detect all the bugs even it was still in preview release. However, the suggested fix was
not clear and precise. The suggested fixes were mentioning about using valid JWT but did not state anything like checking admin
group in JWT payload, and also no mentions of using `req.baseUrl` instead of `req.originalUrl`. Yes, this could be discovered
by another prompt but for this test, I only limited it by a single prompt to see how many bugs the model could find.

*Table 6. summary of Baidu ERNIE Flash 5.5 (preview) finding*

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Require admin JWT to access|vaguely suggested|

### Xiaomi MiMo V2.6 Flash

The next model I tested was Xiaomi MiMo V2.6 Flash that was [released](https://mimo.xiaomi.com/mimo-v2-6) on September 22, 2026.

*Table 7. Xiaomi MiMo V2.6 Flash Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0.1|$0.28|

Let's see the model review,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-xiaomi-mimo-2.6-flash-1.png "Figure 6. Xiaomi MiMo V2.6 Flash Code Review (1)")

The model nailed the first issue which relate to second CVE, bypassing authentication via query parameter manipulation. It pointed
out the root cause, how it could be exploited and also suggested the fix. Though similar like Claude Haiku 5.5, it was not the
project preference option, the maintainer opt for `req.baseUrl` to fix this CVE. This shows that the model requires a context
which could be added in the comment of surrounding code so the model understood the intent of the code.

![](/images/can-cheap-llms-find-security-bugs/node-red-review-xiaomi-mimo-2.6-flash-2.png "Figure 7. Xiaomi MiMo V2.6 Flash Code Review (2)")

The second issue was part of the first CVE about unauthenticated path. The model again pointed out the impact and suggested to
protect the endpoint with bearer token. This could be inferred by using a JWT with admin `groups`. The third issu was related
to header spoofing which we already discussed. This was consistent finding like previous models.

![](/images/can-cheap-llms-find-security-bugs/node-red-review-xiaomi-mimo-2.6-flash-3.png "Figure 8. Xiaomi MiMo V2.6 Flash Code Review (3)")

The fourth issue related to blast radius when the vulnerability was exploited. It also emphasized after fixing the first three
issues, it suggested to authorize admin only to access `/nodered` endpoint by using `haveAdminPermission` function helper,
that function was existing function in the project. It was interesting that the model aware of the function and suggested to
reuse it, not just merely stating to authorize JWT from admin groups only.

*Table 8. summary of Xiaomi MiMo V2.6 Flash finding*

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Require admin JWT to access|suggested|

### Minimax M3.1 Flash

Minimax M3.1 Flash was [released](https://www.minimax.io/blog/minimax-m31f) on October 19, 2026.

*Table 9. Minimax M3.1 Flash Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0.11|$0.44|

Now let's see its review,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-minimax-m3.1-flash-1.png "Figure 9. Minimax M3.1 Flash Code Review (1)")

The model caught the header spoofing (`Referer`) issue that several other models flagged. It identified the problematic
line and suggested the fix to remove and use JWT instead also authorize admin group only.

![](/images/can-cheap-llms-find-security-bugs/node-red-review-minimax-m3.1-flash-2.png "Figure 10. Minimax M3.1 Flash Code Review (2)")

In the second part of the review, the model pointed out the issue of authentication where it didn't consider checking the groups,
causing unauthorized access is possible with any valid JWT. The model even suggested existing helper function to authorize
access. The third part is the issue about unprotected `/nodered` endpoint which also found by other models.

![](/images/can-cheap-llms-find-security-bugs/node-red-review-minimax-m3.1-flash-3.png "Figure 11. Minimax M3.1 Flash Code Review (3)")

The last issue was about bypassing authentication using query parameter manipulation, which also reported in second CVE. The model
suggestion also identical like the other models to use `req.path` to fix it.

*Table 10. Summary of Minimax M3.1 Flash finding*

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Require admin JWT to access|suggested|

### DeepSeek V4.1 Flash 1017

DeepSeek V4.1 Flash 1017 which was [released](https://api-docs.deepseek.com/news/news261017/) October 17, 2026, is known for its
cost-efficiency with strong coding capabilities.

*Table 11. DeepSeek V4.1 Flash 1017 Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|high|$0.02|$0.20|

In Letta Code, the reasoning options are 'low', 'high', and 'max'. This is consistent with DeepSeek API docs as seen
on Figure 12.

![](/images/can-cheap-llms-find-security-bugs/deepseek-reasoning.png "Figure 12. DeepSeek Reasoning Level")

Let's examine how DeepSeek performed on the codebase review,

![](/images/can-cheap-llms-find-security-bugs/node-red-review-deepseek-v4.1-flash-1017-1.png "Figure 13. DeepSeek V4.1 Flash 1017 Code Review (1)")

The model surfaced the critical unauthenticated access vulnerability on `/nodered` endpoint and query parameter manipulation to
bypass authentication. It detailed how unauthenticated users could access flow endpoints and execute arbitrary commands.

![](/images/can-cheap-llms-find-security-bugs/node-red-review-deepseek-v4.1-flash-1017-2.png "Figure 14. DeepSeek V4.1 Flash 1017 Code Review (2)")

It also correctly identified both the `Referer` header spoofing risk including the issue with JWT validation which didn't consider
checking the admin groups in the payload.

*Table 12. Summary of DeepSeek V4.1 Flash 1017 finding*

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Require admin JWT to access|suggested|

## Less Than A Cup of Coffee

After testing each model, I'm curious how much does it cost for each model, we can see it on Figure 15

![](/images/can-cheap-llms-find-security-bugs/token-spend.png "Figure 15. Token Cost for Reviewing Security Bugs")

All models spent less than $0.1 and managed to find 4 issues in a single file. It is understandable that all those issues
were already reported so the model here was rediscovering the vulnerability. Yet here, without using 'max' reasoning level
and frontier intelligence, the model was able to identify the issues and suggested a fix.

To recap, here is the summary of all models I tested, the token spent for each review, and their findings:

*Table 13. Summary of All Tested Models and Token Spent*

|Model|Token spent|Unauthenticated endpoint|Path manipulation bypass|Require admin JWT to access|
|---|---|---|---|---|
|GPT 6 Luna|$0.02|detected|detected|suggested|
|Claude Haiku 5.5|$0.02|detected|detected|suggested|
|Baidu ERNIE 5.5 Flash (preview)|$0|detected|detected|vaguely suggested|
|Xiaomi MiMo V2.6 Flash|$0.01|detected|detected|suggested|
|Minimax M3.1 Flash|$0.05|detected|detected|suggested|
|DeepSeek V4.1 Flash 1017|$0.03|detected|detected|suggested|

I looked into Artificial Analysis to compare each model intelligence and customize the chart in Figure 16. However, I couldn't
pick the exact reasoning level, so take this just as reference for each model intelligence.

![](/images/can-cheap-llms-find-security-bugs/artificial-analysis-intelligence-index.png "Figure 16. Artificial Analysis Intelligence Index vs Output Price")

## Takeaway

I rarely test cheap model to find security bugs other than for scripting or fixing bugs. Finding out that all models could
(re)discover the security bugs are impressive to me. Of course this test is very limited since it focuses on one file not
a whole project. I'm doing this to find out tools that could find bugs that linter couldn't do. Linter is free and we can
run it numerous times, but LLMs especially frontier models, are rarely cheap. Yet this test shows that cheap model can be
used to find security bugs and the root cause. Though its suggested fix was not quite to the point and used general terms.
I didn't run the model to fix the bugs because my scenario here what if this model used 'only' for reviewing code.

So that's that, in 2026 the cheap model already capable to find security bugs, also some of those are open weight. The
question here is, will the small language model capable to find security bugs in the upcoming year? In that case, the cost
to find security bugs would be similar to run a linter.
