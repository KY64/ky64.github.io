---
layout: 'blog.njk'
title: "Failed Attempt: Getting Direction Without A Map"
description: Short summary of the post for search results and link previews.
tags: blog
date: 2026-12-25
---

# Failed Attempt: Getting Direction Without A Map

I've been working on a feature for my [website](https://di-surabaya.com/) to provide information related to public transportation
in a city where I live. The website already has a link to download the latest public transportation roadmap in PDF format.
However, a mere PDF file is not enough since not everyone can easily recognise the route just by looking at the map. When I was
standing near the bus stop, I often heard people asking the route for specific unit, which unit should take them to their
destination, even asked whether the bus they've been waiting will stop at where they stand. One of them admitted they got the
roadmap but didn't know what to look for.

I thought, the map was so clear but why was it confusing for others? From that moment, I attempted to simplify the roadmap.
Instead of splitting the route into a dedicated poster for each unit's roadmap, I made a sequence of text that guided the
reader where to wait, which unit to ride, and where to drop. Using free quotas from maps provider to get directions.
However, once the free quota reached its limit, people won't be able to use it. I don't want to pay a single penny for this
hobby project. So I tried to find alternatives to cut cost.

I write this for myself about what I had done to circumvent the free limit and why it's still fail.

![](/images/failed-attempt-getting-direction-without-a-map/cropped-roadmap.png "Figure 1. Public Transportation Roadmap ([source](https://drive.google.com/file/d/1ItGg1wTeG_AGRnDy7ou7pl6NY2oATm0S/view?pli=1))")

## Backlog

This idea had been in my mind for a year. Informing people on how to use public transportation to navigate the city. Back then,
I didn't find LLM could give a straight answer which bus stop I need to go, and where would I need to take transit. Yet
considering existing alternatives, people could find it using their preferred maps provider, and there is also mobile apps
created by government to track the bus and show the roadmap. As this dilemma stopping me from trying, I took a bus to go where
I want to almost every weekend.

Weekend after weekend, I kept hearing the same questions whether from youth or elder people. I kept getting back to my private
workspace in the evening only to face the same hurdle. How can I convert the map into readable information? Using Google Maps
was the obvious answer but I was not convince whether the transit route was up to date. There was a time when the bus stopped
not where it should be based on Google Maps. Twice.

A few months passed, I saw people in LinkedIn started showcasing their craft using LLM. A friend in group chat mentioned
me to checkout a website. It was a live tracking [website](https://opentransum.randspace0.com/) of public transportation
on almost every region, except my city. It showed the map, but was not tracking the movement. Weeks after, I stumbled upon
yet another website. This time, it was specifically focus on public transportation in my city. There were TWO of them,
klacak.id and tfsurabaya.web.id. Both were live tracking the public transportation movement. Someone already solved the problem!
