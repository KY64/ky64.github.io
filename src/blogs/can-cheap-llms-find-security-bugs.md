---
layout: 'blog.njk'
title: Can Cheap LLMs Find Security Bugs?
description: We often hear about frontier LLM find vulnerabitilies which cost a lot of money, can cheaper LLM do it?
tags: blog
date: 2026-12-01
---

# Can Cheap LLMs Find Security Bugs?

I was reading Symantec Threat Hunter Team blog "Cyber Predicitions for 2027". In the blog, they [highlight](https://www.security.com/threat-intelligence/cyber-ai-predictions-2027#:~:text=AI%20agents%20will%20increasingly%20handle%20reconnaissance%2C%20exploitation%2C%20credential%20theft%20and%20lateral%20movement%2C%20working%20at%20machine%20pace.%C2%A0)
*"AI agents will increasingly handle reconnaissance, exploitation, credential theft and lateral movement, working at machine
pace."*. This has started happening since [ARTEX](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)
being misused for malicious purpose. Meanwhile, frontier LLM [has](https://www.bleepingcomputer.com/news/security/openais-new-gpt-6-cyber-ai-finds-81-firefox-flaws-948-linux-bugs/)
been used to find bugs and patching it. Though only certain organisation with enough budget that could access the frontier LLM
with cybersecurity capabilities, there is [initiative](https://trailofbits.com/patch-the-planet) to give access to open-source
project to find and fix bugs using it. However, what about the projects that didn't apply to get access or may be rejected for some reasons? Would it be enough if they
opt for less expensive LLM to find bugs?

I've been testing cheap LLM which cost less than equal to $0.5/output to do code review for existing codebase. All models were released
in 2026. This test is done to answer my question after [analyzing](../analyzing-scada-software-cve) CVE reports in an
open-source project. What I did here is, I checked out to early commit where the security bugs existed and let the LLM review
the codebase. I wanted to know if it could discover all the bugs in the CVE reports I analyzed before. My focus is spending
less cost as possible to see how many security bugs it could find.

> **Notes**:
>
> _From now on, I will refer LLM as "model" so it is (anecdotically) easier to read it loud inside our head._

## Setting Up

For this test, I'm using a coding agent CLI since it offers tools to read file, run command, manage context, and connect to
LLM provider. I'm using [Letta Code](https://github.com/letta-ai/letta-code) version 0.34.69, it's just preference and I've
been using it for a while. Any coding agent CLI is fine as long as it has tools that I mentioned earlier.

Another thing that I use for this test is agent skill to do code review. I have made one that I'm using for my coding agent
which I share in repository ([link](https://codeberg.org/ky64/agent-skills/src/branch/main/code-review)).
What this skill does is guiding the agent to review a codebase from investigating the dependency, understanding context
between lines of code and testing its assumption. Despite agent skill is not 100% guaranteed to be followed by LLM, at least
this helps to prevent me from writing verbose prompt over and over to get consistent output structure. Later, this skill is
used by typing `/code-review`.

The project that I'm testing is FUXA, a web-based SCADA software which I have written about its security bugs [before](../analyzing-scada-software-cve).
The security bugs existed on commit [5d8463f](https://github.com/frangoteam/FUXA/tree/5d8463f5d1cf6fac512ff3f4c6889901330c4c21)
which was part of release v1.2.8. Let's switch to that commit first before we start:

```
> git checkout 5d8463f
HEAD is now at 5d8463f5 Build for release
```

## Reviewing Security Bugs

How do we do this test is by giving it the same prompt for every model:

```
/code-review review for security risk in @server/integrations/node-red/index.js
```
