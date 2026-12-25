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
standing near the bus stop, I often heard people asking the route for specific unit, when will the bus come, which unit should
take them to their destination, even asked whether the bus they've been waiting will stop at where they stand. One of them
admitted they got the roadmap but didn't know what to look for.

I thought, the map was so clear but why was it confusing for others? From that moment, I attempted to simplify the roadmap.
Instead of splitting the route into a dedicated poster for each unit's roadmap, I made a sequence of text that guided the
reader where to wait, which unit to ride, and where to drop. Using free quotas from maps provider to get directions.
However, once the free quota reached its limit, people won't be able to use it. I don't want to pay a single penny for this
hobby project. So I tried to find alternatives to cut cost.

I write this for myself about what I had done to circumvent the free limit and why it's still fail.

![](/images/failed-attempt-getting-direction-without-a-map/cropped-roadmap.png "Figure 1. Public Transportation Roadmap ([source](https://drive.google.com/file/d/1ItGg1wTeG_AGRnDy7ou7pl6NY2oATm0S/view?pli=1))")

## Backlog

This idea had been in my mind for a year. Building a website to inform people how to use public transportation to navigate
the city. Back then, I didn't find LLM could give a straight answer which bus stop I need to go, and where would I need to
take transit. Yet considering existing alternatives, people could find it using their preferred maps provider, and there was
also mobile apps created by government to track the bus and show the roadmap. However, I found the following issues with existing
alternatives:

1. The existing maps provider couldn't give accurate estimation of bus arrival time
2. The transit route in existing maps provider could desync from reality. There was a time when the bus stopped not where
it should be.
3. Some people frequently use map application but they can't read it, they only use the navigation feature to get direction.
4. The goverment released a mobile apps, but it was limited to specific operating system.
5. Since this information was public, I personally perceived mobile apps as sealing the information. Despite the benefit of
GPS feature or anything.
6. It's not uncommon for people to use mobile devices with outdated operating systems, limited hardware specifications, or
even insufficient storage space.

These issues were the reason why I wanted to simplify the maps and put it in the website. A website could be accessed through
mobile and desktop. Since it was only showing texts and pictures, any browser could support it. However, my only hurdle was
I couldn't get the latest transit route through API which used in the government's mobile apps. I could only use PDF file and
extracted information, looked for what was new and changed. At that time, I didn't have a lot of time to do it manually. So
it ended up as an idea only.

A few months passed, I saw people in LinkedIn started showcasing their craft using LLM. A friend in a group chat mentioned
me to checkout a website. It was a live tracking [website](https://opentransum.randspace0.com/) of public transportation
on almost every region, except my city. It showed the map, but was not tracking the bus movement. Weeks after, I stumbled upon
yet another website. This time, it was specifically focus on public transportation in my city. There were TWO of them,
klacak.id and tfsurabaya.web.id. Both were live tracking the public transportation movement in an interactive map. Someone
already solved the problem!

![](/images/failed-attempt-getting-direction-without-a-map/tfsurabaya-web.png "Figure 2. Screenshot of tfsurabaya.web.id")

## Rumination

Well, partly. I explored their website, admiring how the animated vehicle teleported by few inches periodically, and how they
even put an estimated speed for each vehicle. We could click each bus stop represented as dots and found the transit information.
I started to think there was no point to continue my idea. Until I tried to look for navigation feature.

Unlike Google Maps where we can search our destination and it will tell us which bus stops we need to stop by. The website didn't
have that yet, we needed to know which transport would stop near our destination. Which means, we had to open each route
and checked if that route was what we looked for.

Knowing that someone could make this, there was no reason to think it was not possible. I emailed one of the creator to ask
whether they had an API that I could use for my website. Despite I could see the request through my browser, I should ask them
first if I could use any. No response after a week.

![](/images/failed-attempt-getting-direction-without-a-map/klacak-web.png "Figure 3. Screenshot of klacak.id")

## Being Pragmatic
