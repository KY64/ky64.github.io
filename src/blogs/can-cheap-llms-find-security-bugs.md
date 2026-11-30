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

I've been testing cheap LLM that cost less than $0.6/output to do code review for existing codebase. All models were released
in 2026. This test is done to answer my question after [analyzing](../analyzing-scada-software-cve) CVE reports in an
open-source project. What I did here is, I checked out to early commit where the security bugs existed and let the LLM review
the codebase. I wanted to know if it could discover all the bugs in the CVE reports I analyzed before. My focus is spending
less cost as possible to see how many security bugs it could find.

> **Notes**:
>
> _From now on, I will refer LLM as "model" so it is (anecdotically) easier to read it loud inside our head._
