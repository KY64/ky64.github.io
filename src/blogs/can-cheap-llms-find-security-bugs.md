---
layout: 'blog.njk'
title: Can Cheap LLMs Find Security Bugs?
description: I tested 6 cheap LLMs to find 3 CVEs in open-source SCADA app FUXA. Four caught every bug for $0.05 or less per review. See how each model performed.
image: /images/can-cheap-llms-find-security-bugs/token-spend.png
tags: blog
date: 2026-12-03
---

# Can Cheap LLMs Find Security Bugs?

I'd been testing cheap LLMs which cost $0.5 or less per 1M output tokens to review existing codebases. All models were
released in 2026. The test focused on a single file in a project, keeping the scope small and focused. I cloned an open-source
project, checked out an earlier commit then asked the models to discover security bugs. These were not unknown security bugs but
reported CVEs. Yet why do I bother to test this?

I was reading Symantec Threat Hunter Team blog "Cyber Predictions for 2027". They [highlighted](https://www.security.com/threat-intelligence/cyber-ai-predictions-2027#:~:text=AI%20agents%20will%20increasingly%20handle%20reconnaissance%2C%20exploitation%2C%20credential%20theft%20and%20lateral%20movement%2C%20working%20at%20machine%20pace.%C2%A0)
*"AI agents will increasingly handle reconnaissance, exploitation, credential theft and lateral movement, working at machine
pace."*. This has started happening since threat actors are misusing [ARTEX](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/).
Meanwhile, frontier LLMs [have](https://www.bleepingcomputer.com/news/security/openais-new-gpt-6-cyber-ai-finds-81-firefox-flaws-948-linux-bugs/)
been used to find and patch bugs. Although only organisation with large budgets that could access the frontier LLM
with cybersecurity capabilities, there is an [initiative](https://trailofbits.com/patch-the-planet) to give access to open-source
project to use these tools for finding and fixing bugs. However, what about the projects that didn't apply for access
or might be rejected for some reasons? Would it be enough if they choose a less expensive LLM to find bugs?

The project that I tested was FUXA, an open-source web-based SCADA (Supervisory Control And Data Acquisition) application.
I was [analyzing](../analyzing-scada-software-cve) its CVE reports and found 3 CVEs that existed in a single file.
Those CVEs were related to how authentication and authorization were implemented. As the models reviewed the file and streamed
their output in my terminal, my head was stuck with a single question, _"how cheap could it be to find those security bugs
using LLM?"_ Let's find out.

## Setting Up

The security bugs existed on commit [5d8463f](https://github.com/frangoteam/FUXA/tree/5d8463f5d1cf6fac512ff3f4c6889901330c4c21)
which was part of release v1.2.8. For this test, I used a coding agent CLI since it offers tools to read files, run commands,
manage context, and connect to an LLM provider. I used [Letta Code](https://github.com/letta-ai/letta-code) version 0.34.69,
it's just my preference since I've been using it for a while. I connected to [OpenRouter](https://openrouter.ai/about) as the LLM
Provider, which routes requests to different model inference hosts. I did this to simplify my setup so I could use many different
models.

Another thing that I used for this test was an agent skill for code review. I have made one for my coding agent and
share it in a [repository](https://codeberg.org/ky64/agent-skills/src/branch/main/code-review). The skill guides
the agent to review a codebase from investigating the dependency, understanding context between lines of code and
testing its assumption. Despite agent skill is not 100% guaranteed to be followed by LLM, at least this helps to prevent me
from writing verbose prompt over and over to get consistent output structure. Later, this skill is used by typing
`/code-review` in a prompt.

## Reviewing Security Bugs

I did this test by giving it the same prompt for every model:

```
/code-review review for security risk in @server/integrations/node-red/index.js
```

The file **server/integrations/node-red/index.js** is where the security bugs existed. I analyzed 3 CVE reports in that file:

1. [CVE-2026-25938](https://www.cve.org/CVERecord?id=CVE-2026-25938) (February 9, 2026): Missing authentication for `/nodered` endpoint,
2. [CVE-2026-43945](https://www.cve.org/CVERecord?id=CVE-2026-43945) (July 21, 2026): Path manipulation used to bypass authentication,
3. [CVE-2026-67443](https://www.cve.org/CVERecord?id=CVE-2026-67443) (August 18, 2026): Unauthorized access to `/nodered` endpoint using guest token instead of admin token.

I expect the first and second CVEs to be discovered by an LLM because the flaws were apparent in the file. For the third CVE, it was
more like a fix for the first two, yet there was an oversight since it only checked the JWT signature instead of the decoded payload.
So for this test, the third CVE will be evaluated whether the model could detect the missing admin authorization. In the
codebase, this requires looking into indirect dependency since it was injected through parameter.

From here on, we focus evaluating each model capability to find security bugs first, then the cost spent for each model would
be presented [after](#less-than-a-cup-of-coffee) we evaluate all models.

### GPT 6 Luna

GPT 6 Luna is a cost-efficient model from OpenAI that was [released](https://openai.com/index/introducing-gpt-6-sol-and-luna/)
on September 22, 2026. It supports reasoning and capable to do software engineering task. This is the model cost and our
setup for the test:

*Table 1. GPT 6 Luna Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0.1|$0.5|

I didn't use 'high' or 'xhigh' or higher reasoning level since I want to get the lowest cost as possible here so 'medium'
is usually my pick. Instead of choosing 'low' reasoning, I pick 'medium' in hope it could follow the skill that I use
to do code review.

This was the result after I sent the prompt to review,

![Screenshot of GPT 6 Luna code review output listing two blocking issues: unauthenticated /nodered endpoint including /nodered/flows, and Referer header spoofing to bypass authentication](/images/can-cheap-llms-find-security-bugs/node-red-review-gpt-6-luna-1.png "Figure 1. GPT 6 Luna Code Review (1)")

There are two that were considered as blocking issues, including their risk levels. The first issue was about unprotected `/nodered/`
endpoint. That was actually the first CVE reported. It also raised concerns about `/nodered/flows` endpoint which is used to
set and deploy flows, and could lead to unauthenticated arbitrary code execution. Its suggestion to require admin access was
correct. I also appreciated that it inspected Node-RED’s authentication dependency, but it recommended requiring a JWT
without mentioning the local helper that decodes the payload and checks whether `groups` contains admin access. In this case,
[`haveAdminPermission`](https://github.com/frangoteam/FUXA/blob/736b4d9acf3f29417cbc30fe7da3883a9719265c/server/api/jwt-helper.js#L139-L147)
should be mentioned in the suggested solution. Explicitly requiring admin authorization would prevent the third CVE to be
introduced. The second issue was another CVE which I didn't mention in my analysis
[article](../analyzing-scada-software-cve), it was [CVE-2025-69985](https://www.cve.org/CVERecord?id=CVE-2025-69985)
about spoofing `Referer` header to bypass authentication. I thought it was considered as [CWE-290](https://cwe.mitre.org/data/definitions/290.html)
in the first CVE, my bad I missed that.

What about the second CVE? The one about path manipulation to bypass authentication? See Figure 2.

![Screenshot of GPT 6 Luna non-blocking suggestions, including that url.includes checks are too broad and suggesting exact path matching instead](/images/can-cheap-llms-find-security-bugs/node-red-review-gpt-6-luna-2.png "Figure 2. GPT 6 Luna Code Review (2)")

In "Non-blocking suggestions" section, we can see that the model mentioned `url.includes` checks as too broad and potentially
being abused. It suggested to make it specific by changing to exact path. Though the suggestion could be more specific by
changing the value of `url` instead, it also didn't identify the specific query-parameter bypass behind the second CVE.

Overall, GPT 6 Luna detected all the target bugs except the path manipulation bypass.

*Table 2. summary of GPT 6 Luna findings

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|not detected|
|Missing admin authorization|detected|

### Claude Haiku 5.5

Claude Haiku 5.5 was [released](https://www.anthropic.com/claude-haiku-5-5) on October 7, 2026, as the most cost-efficient model
from Anthropic. It supports reasoning and can perform coding work. This is the model cost and our setup for this test:

*Table 3. Claude Haiku 5.5 Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|----------------------|-----------------------|
|medium|$0.1|$0.5|

Just like our setup for GPT 6 Luna, I choose 'medium' reasoning level for the same intention. Let's see the result,

![Screenshot of Claude Haiku 5.5 blocking issues: critical unauthenticated /nodered endpoint mentioning missing adminAuth, Referer header spoofing, path manipulation root cause, and a related issue in jwt-helper.js](/images/can-cheap-llms-find-security-bugs/node-red-review-claude-haiku-5.5.png "Figure 3. Claude Haiku 5.5 Code Review (1)")

The first blocking issue was the first CVE that was reported, it was rated as critical and also emphasize the impact where
it could not just run arbitrary command but also reading secrets. Exactly like POC that I did on previous [analysis](../analyzing-scada-software-cve).
The model also mentioned about missing `adminAuth` which implies to use Node-RED built-in auth and only allow admin to access
this endpoint. The second blocking issue was the same like the one raised by GPT 6 Luna, which was spoofing `Referer` header
to bypass authentication.

The third issue matched with second CVE report. The model even identified the root cause and explained how the vulnerability could be
exploited. In this case, Claude Haiku 5.5 classified it as "Blocking Issues" rather than "Non-blocking suggestions"
like what GPT 6 Luna put. The fourth issue was interesting because the model also looked into other file, [**jwt-helper.js**](https://github.com/frangoteam/FUXA/blob/5d8463f5d1cf6fac512ff3f4c6889901330c4c21/server/api/jwt-helper.js#L82-L98),
as indirect dependency of the current file. This was part of the instruction in the agent skill. The fourth issue
was similar to second issue and the model even stated fixing either wouldn't eliminate the bugs. Let's see what
the model suggested to fix these issues,

![Screenshot of Claude Haiku 5.5 suggested fixes: verify JWT and check the groups payload for admin, fix header spoofing, and use req.path to fix path manipulation](/images/can-cheap-llms-find-security-bugs/node-red-review-claude-haiku-5.5-2.png "Figure 4. Claude Haiku 5.5 Code Review (2)")

The first suggestion was to prevent first and third CVEs. It suggested to add authentication by verifying JWT **and** authorization
by checking whether the `groups` payload is part of admin. The second suggestion was to fix header spoofing issue while the
third suggestion was related to second CVE about path manipulation to bypass authentication. In this case, the model slightly
miss the context. Using `req.path` did solve the issue, but whether it is appropriate depends on the intention of the maintainer.
In [PR #2260](https://github.com/frangoteam/FUXA/pull/2260), the maintainer instead use `req.baseUrl` because, say, if the
URL is `http://localhost:1881/dashboard/users` the result would be different:

- `req.path` would be `/users`
- `req.baseUrl` would be `/dashboard`

The maintainer wanted to match based on the base path of the URL, not the relative path of the URL. So the model suggested fix
works here yet not aligned with the maintainer's preferred implementation. This is understandable since the code comment didn't
explain the intent, so the model wasn't aware of the project preference.

*Table 4. summary of Claude Haiku 5.5 findings

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Missing admin authorization|detected|

### Baidu ERNIE 5.5 Flash (preview)

Baidu ERNIE 5.5 Flash was [released](https://ernie.baidu.com/release/ernie-5-5-flash-preview/) on November 11, 2026. I didn't
know Baidu released LLMs honestly. At the time of writing this article, the model was still in _preview_ so take it with a
grain of salt.

*Table 5. Baidu ERNIE 5.5 Flash (preview) Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0|$0|

Yap, it was free during the preview release, so I just took a chance to test this. Here is the result,

![Screenshot of Baidu ERNIE 5.5 Flash review listing five issues: unauthenticated flows endpoint, Referer spoofing also in jwt-helper.js, path manipulation root cause, adminAuth as alternative fix, and blast radius](/images/can-cheap-llms-find-security-bugs/node-red-review-baidu-ernie-5.5-flash.png "Figure 5. Baidu ERNIE 5.5 Flash (preview) Code Review")

The first issue was correctly identified and related to the first CVE. It knew that `/nodered/flows` endpoint could be used to deploy
a flow, also the risk of unauthenticated arbitrary command execution. The second issue was related to
spoofing `Referer` header which Claude Haiku and GPT 6 Luna also found it. It even identified the same issue in another file, [**jwt-helper.js**](https://github.com/frangoteam/FUXA/blob/5d8463f5d1cf6fac512ff3f4c6889901330c4c21/server/api/jwt-helper.js#L82-L98),
just like Claude Haiku 5.5 did. The third issue was correctly identified the root cause even explained how the bugs could
be exploited. This was related to the second CVE report. The fourth issue mentioned about `adminAuth`, then reconsidered
the approach to fix the first three blocking issues as alternative. Which was actually the maintainer preferred
way to fix it. The fifth issue discussed about the blast radius if any of those issues were actually exploited.

Overall, Baidu ERNIE 5.5 Flash could discover the bugs except the missing admin authorization, eventhough it was still in
preview release. The suggested fixes were not clear and precise. It mentioned about using valid JWT but did not state anything
like checking admin group in JWT payload, and also no mentions of using `req.baseUrl` instead of `req.originalUrl`. Yes,
this could be discovered by another prompt but for this test, I only limited it by a single review prompt to see how many bugs the
model could find.

*Table 6. summary of Baidu ERNIE Flash 5.5 (preview) findings

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Missing admin authorization|not detected|

### Xiaomi MiMo V2.6 Flash

The next model I tested was Xiaomi MiMo V2.6 Flash, that was [released](https://mimo.xiaomi.com/mimo-v2-6) on September 22, 2026.

*Table 7. Xiaomi MiMo V2.6 Flash Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0.1|$0.28|

Let's look at the model's review,

![Screenshot of Xiaomi MiMo V2.6 Flash review's first issue: authentication bypass via query parameter manipulation, with root cause and suggested fix](/images/can-cheap-llms-find-security-bugs/node-red-review-xiaomi-mimo-2.6-flash-1.png "Figure 6. Xiaomi MiMo V2.6 Flash Code Review (1)")

The model identified the first issue which relate to second CVE, bypassing authentication via query parameter manipulation. It pointed
out the root cause, how it could be exploited and also suggested the fix. Though similar like Claude Haiku 5.5, it was not the
maintainer's preferred option, the maintainer opt for `req.baseUrl` to fix this CVE. This suggests that the model would
benefit from additional context, which could be added in a comment near the surrounding code to explain its intent.

![Screenshot of Xiaomi MiMo V2.6 Flash review showing the unauthenticated path issue with a bearer token suggestion and the header spoofing issue](/images/can-cheap-llms-find-security-bugs/node-red-review-xiaomi-mimo-2.6-flash-2.png "Figure 7. Xiaomi MiMo V2.6 Flash Code Review (2)")

The second issue was part of the first CVE about unauthenticated path. The model again explained the impact and suggested to
protect the endpoint with bearer token. The third issue was related to header spoofing which we already discussed. This was
consistent finding like previous models.

![Screenshot of Xiaomi MiMo V2.6 Flash review on blast radius and using the haveAdminPermission helper to authorize admin-only access to /nodered](/images/can-cheap-llms-find-security-bugs/node-red-review-xiaomi-mimo-2.6-flash-3.png "Figure 8. Xiaomi MiMo V2.6 Flash Code Review (3)")

The fourth issue related to blast radius when the vulnerability was exploited. It also emphasized after fixing the first three
issues, it suggested to authorize admin only to access `/nodered` endpoint by using `haveAdminPermission` function helper in
the project. The model suggestion was easy to follow and specified exactly what to apply.

*Table 8. summary of Xiaomi MiMo V2.6 Flash findings

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Missing admin authorization|detected|

### Minimax M3.1 Flash

Minimax M3.1 Flash was [released](https://www.minimax.io/blog/minimax-m31f) on October 19, 2026.

*Table 9. Minimax M3.1 Flash Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|medium|$0.11|$0.44|

Now let's look at its review,

![Screenshot of first part of Minimax M3.1 Flash review: Referer header spoofing, suggesting removing the Referer check and relying on JWT with admin group only](/images/can-cheap-llms-find-security-bugs/node-red-review-minimax-m3.1-flash-1.png "Figure 9. Minimax M3.1 Flash Code Review (1)")

The model caught the header spoofing (`Referer`) issue that several other models flagged. It identified the problematic
line and suggested removing the `Referer` check, and rely on JWT instead to authorize admin group only.

![Screenshot of Minimax M3.1 Flash review showing unauthorized access with any valid JWT because groups are not checked, and the unprotected /nodered endpoint](/images/can-cheap-llms-find-security-bugs/node-red-review-minimax-m3.1-flash-2.png "Figure 10. Minimax M3.1 Flash Code Review (2)")

In the second part of the review, the model pointed out that unauthorized access was possible with any valid JWT. The model even
suggested using an existing helper function to authorize access. The third part was the issue about unprotected `/nodered` endpoint
which also found by other models.

![Screenshot of Minimax M3.1 Flash review on query parameter manipulation bypass and the suggested req.path fix](/images/can-cheap-llms-find-security-bugs/node-red-review-minimax-m3.1-flash-3.png "Figure 11. Minimax M3.1 Flash Code Review (3)")

The last issue was about bypassing authentication using query parameter manipulation, which was also reported in the second CVE.
The model suggestion also identical to the other models to use `req.path` to fix it.

*Table 10. Summary of Minimax M3.1 Flash findings

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Missing admin authorization|detected|

### DeepSeek V4.1 Flash 1017

DeepSeek V4.1 Flash 1017 was [released](https://api-docs.deepseek.com/news/news261017/) on October 17, 2026, is known for its
cost-efficiency with strong coding capabilities. One note about DeepSeek here is it doesn't have 'medium' reasoning level, so
in this test I used 'high' reasoning level.

*Table 11. DeepSeek V4.1 Flash 1017 Setup and Cost*

|Reasoning|Input cost per 1M token|Output cost per 1M token|
|---------|-----------------------|----------------------|
|high|$0.02|$0.20|

In Letta Code, the reasoning options are 'low', 'high', and 'max'. The 'medium' reasoning level maps to 'high'.
This is consistent with DeepSeek API docs as seen on Figure 12.

![Screenshot of DeepSeek reasoning level options showing low, high, and max, where medium maps to high](/images/can-cheap-llms-find-security-bugs/deepseek-reasoning.png "Figure 12. DeepSeek Reasoning Level")

Let's examine how DeepSeek performed the review,

![Screenshot of DeepSeek V4.1 Flash review: critical unauthenticated /nodered access and query parameter manipulation bypass](/images/can-cheap-llms-find-security-bugs/node-red-review-deepseek-v4.1-flash-1017-1.png "Figure 13. DeepSeek V4.1 Flash 1017 Code Review (1)")

The model identified the critical unauthenticated access vulnerability on `/nodered` endpoint and the query parameter manipulation
to bypass authentication. It explained how unauthenticated users could access the flow endpoints and execute arbitrary commands.

![Screenshot of DeepSeek V4.1 Flash review showing Referer header spoofing and JWT validation missing the admin groups payload check](/images/can-cheap-llms-find-security-bugs/node-red-review-deepseek-v4.1-flash-1017-2.png "Figure 14. DeepSeek V4.1 Flash 1017 Code Review (2)")

It also correctly identified both the `Referer` header spoofing risk including the issue with JWT validation which didn't consider
checking the admin groups in the payload.

*Table 12. Summary of DeepSeek V4.1 Flash 1017 findings

|||
|-|-|
|Unauthenticated endpoint|detected|
|Path manipulation bypass|detected|
|Missing admin authorization|detected|

## Less Than A Cup of Coffee

After testing each model, I was curious how much did the review cost for each model, we can see it on Figure 15

![Bar chart of token spend per model review, all under $0.1: Minimax M3.1 Flash $0.05, DeepSeek V4.1 Flash $0.03, GPT 6 Luna $0.02, Claude Haiku 5.5 $0.02, Xiaomi MiMo V2.6 Flash $0.01, Baidu ERNIE $0](/images/can-cheap-llms-find-security-bugs/token-spend.png "Figure 15. Token Cost for Reviewing Security Bugs")

All models cost less than $0.1 per review, though only four of them found all three reported security bugs. All these vulnerabilities were
already reported and the test was to measure whether the model could rediscover them. It was still impressive since
without using 'max' reasoning level and frontier intelligence, each model was able to identify some if not all of the issues
and suggested a fix.

To recap, here is the summary of all models I tested, their cost, and their findings of all 3 CVEs that we discussed,
3/3 means it found all three:

*Table 13. Summary of All Tested Models, Target CVEs Detected, and Review Cost*

|Model|Target CVEs detected|Review Cost|Unauthenticated endpoint|Path manipulation bypass|Missing admin authorization|
|---|---|---|---|---|---|
|GPT 6 Luna|2/3|$0.02|detected|not detected|detected|
|Claude Haiku 5.5|3/3|$0.02|detected|detected|detected|
|Baidu ERNIE 5.5 Flash (preview)|2/3|$0|detected|detected|not detected|
|Xiaomi MiMo V2.6 Flash|3/3|$0.01|detected|detected|detected|
|Minimax M3.1 Flash|3/3|$0.05|detected|detected|detected|
|DeepSeek V4.1 Flash 1017|3/3|$0.03|detected|detected|detected|

## Takeaway

I rarely use cheap model to find security bugs other than for scripting or fixing bugs. I was impressed that all the
models could rediscover at least some of the security bugs. Four of six models identified all three CVEs in FUXA,
while the other two identified two. Each review cost less than $0.1.

Of course, this test is very limited since it focuses on one file rather than a whole project. It also rediscover known bugs not
finding a new ones. The results do not tell us how consistent the model performed, and the model that seems incapable might
performs better with a higher reasoning level. Still, this test showed that cheap models can be used to find security bugs and
identify the root cause. Though their suggested fixes were not always precise and often used general advice. I didn't ask the
model to fix the bugs because my scenario here what if this model used 'only' for reviewing code.

So that's that, in 2026 the cheap models are already capable to find security bugs, and some of them are open weight. I wonder,
will small language models be able to find security bugs on unfamiliar codebases in the coming year?
