---
layout: 'blog.njk'
title: "Failed Attempt: Getting Direction Without A Map"
description: My attempt to provide text-based public transportation directions for Surabaya using free map API quota, and why it didn't work without 3rd party maps provider.
tags: blog
date: 2026-12-27
---

# Failed Attempt: Getting Direction Without A Map

I've been working on a feature for my [website](https://di-surabaya.com/) to provide information related to public transportation
in a city where I live. The website already has a link to download the latest public transportation roadmap in PDF format.
However, a mere PDF file is not enough since not everyone can easily recognise the route just by looking at the map. When I was
standing near the bus stop, I often heard people asking the route for specific unit, when will the bus come, which unit should
take them to their destination, even asked whether the bus they've been waiting will stop at where they stand. One of them
admitted they got the roadmap but didn't know what to look for.

I thought, the map was so clear but why was it confusing for others? I'd also been using Google Maps to get transit information
like other people. Yet overtime I realise some of those suggestions could put people life at risk, like dropping at a bus
stop and had to cross a street with moderate speed traffic without zebra cross and pedestrian overpass. I didn't find any way
to suggest a better route for transit in the application.

From that moment, I attempted to simplify the roadmap with more reliable and safe transit information. Instead of creating an
interactive roadmap like Google Maps, I made a sequence of text that guided the reader where to wait, which unit to ride, and
where to drop. Using free quotas from maps provider to get directions. However, once the free quota reached its limit, people
won't be able to use it. I didn't want to pay a single penny for this hobby project. So I tried to find alternatives to cut
cost.

I write this for myself about how I built the feature, what I tried along the way, and why it still failed when I stopped
relying on a maps provider for routing.

![](/images/failed-attempt-getting-direction-without-a-map/cropped-roadmap.png "Figure 1. Public transportation roadmap ([source](https://drive.google.com/file/d/1ItGg1wTeG_AGRnDy7ou7pl6NY2oATm0S/view?pli=1))")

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
had already solved the live-tracking problem! People wouldn't have to rely on mobile apps anymore to estimate the bus arrival
time. Did that solve everything?

![](/images/failed-attempt-getting-direction-without-a-map/tfsurabaya-web.png "Figure 2. Screenshot of tfsurabaya.web.id")

## Rumination

Well, partly. I explored their website, admiring how the animated vehicle teleported by few inches periodically, and how they
even put an estimated speed for each vehicle. We could click each bus stop represented as dots and found the transit information.
I started to think there was no point to continue my idea. Until I tried to look for navigation feature.

Unlike Google Maps where we can search our destination and it would tell us which bus stops we need to stop by. The website didn't
have that yet, we needed to know which bus would stop near our destination. Which means, we had to open each route and checked
if that route was what we looked for.

Knowing that someone could make this, there was no reason to think it was not possible. I emailed one of the creator to ask
whether they had an API that I could use for my website. Despite I could see the request through my browser, I should ask them
first if I could use any. No response after a week. Well, I didn't wait any longer, so I decided to test my idea independently.

![](/images/failed-attempt-getting-direction-without-a-map/klacak-web.png "Figure 3. Screenshot of klacak.id")

## Being Pragmatic

Their websites solved many issues that I mentioned except the third one. People who couldn't read map wouldn't be able to
use it. So my idea was much simpler, people typed their origin and destination then they would get a list of steps they needed
to follow. No interactive map, or animated bus, just neatly organised text.

![](/images/failed-attempt-getting-direction-without-a-map/experimental-user-flow.png "Figure 4. User flow for navigation feature")

As we can see on Figure 4, the new feature will be a dedicated page for helping user navigated using public transportation in
the city. People who visited the website could also download the PDF map file if they prefer for offline navigation. There are
several problems need to be addressed before adding the navigation feature.

### The Fastest Route, Yet an Unsafe Stop

When I wanted to go somewhere with a bus, I looked into the map which bus stop nearby that would take me there. Usually I
compared between Google Maps suggestion and the roadmap in the PDF. Quite often, Google Maps could help me find the best
route. However, on some case there was a better route that was not part of its suggestions.

![](/images/failed-attempt-getting-direction-without-a-map/transit-its-pakuwon.png "Figure 5. Transit suggestion from ITS to Pakuwon Mall")

Let's take a look at Figure 5, I picked a random origin from a university named [ITS](https://www.its.ac.id/en/) and the
destination was [Pakuwon Mall](https://pakuwonmall.com/). The bus stop in ITS was used as transit to 4 routes, yet only one
route would take people to Pakuwon Mall. In this case, Google Maps was able to suggest the fastest route and which bus we
need to take.

While R2 was indeed the best route to reach Pakuwon Mall, Google Maps missed a subtle detail which often cause people faced with
bigger hurdle after dropping from the last stop.

![](/images/failed-attempt-getting-direction-without-a-map/transit-its-pakuwon-last-stop.png "Figure 6. The bus last stop to reach Pakuwon Mall")

Notice "PTC B" in Figure 6? That was what Google Maps suggested people to drop there. At a glance, that made sense since the
mall was just across the bus stop. They could just walk, right?

![](/images/failed-attempt-getting-direction-without-a-map/pakuwon-bus-stop-streetview.png "Figure 7. Streetview of the last bus stop to Pakuwon Mall")

_"Ey yo! Why do we drop here!?"_ that was my impression when I checked the last stop in Google Maps. The building across there
in Figure 7 was Pakuwon Mall but that street wasn't meant for people to cross the street. A lot of moderate speed traffic
with no zebra cross and pedestrian overpass. People who never ride a bus before always got tricked to drop here, then faced
with a bigger hurdle to risk their life as the fun awaited before their eyes. Just because Google Maps told them so.

So what did people learn from Google Maps? Let's take a look at the roadmap created by community which based on update from
government.

![](/images/failed-attempt-getting-direction-without-a-map/pakuwon-bus-stop-roadmap.png "Figure 8. Roadmap of bus stop near Pakuwon Mall")

On Figure 8, the route for bus R2 was the one people took to reach Pakuwon Mall from ITS. The label pointed where the bus stop
suggested by Google Maps. The reality was, there was another bus stop which much closer to Pakuwon Mall so people didn't need
to risk their life crossing the roundabout street. However, as shown on the roadmap, the bus had to go further before making
a U-turn to where people usually dropped, which was where the dedicated bus stop for Pakuwon Mall was.

That was the challenge when relying on Google Maps for finding transit route, some suggestions were a bit off. I tried to
report the issue but couldn't find a way to do it.

### How Should I Measure a City?

The next problem here was how to limit the search only within the city area. I was so naive and thought I needed to index all
street names, district, and places in the city. The plan was to scour the government public data and hoped for the best.

Wait, why didn't I ask a second opinion from the one who already slurped most information in the internet, an LLM.

It suggested to consider geoboundary. I didn't stop asking at one model but three frontier models altogether from different
company. They suggested the same thing. Other people who had deal with map applications may thought the answer was pretty
obvious, yet here I was being clueless how to deal with a map in a computer.

When dealing with a map, I needed to be able to measure it first so I could set a boundary. Otherwise, it would be hard to
describe it formally in a code. In this case, I used latitude and longitude as a way to point the location. Pretty common.
From here, it could be known whether a certain point was outside or inside the boundary. Yet how to 'draw' this boundary in
a map?

I didn't know what I'm looking for so I went back to LLM to ask for suggestion, it pointed me to visit a website which
operated by government and stored [public data](https://ckan.surabaya.go.id/id/dataset/peta-batas-administrasi-kecamatan)
for each district in my city. The file that I needed to draw the boundary was called _**shapefile**_ which had a format `.shp`.
Quoting from [maptionnaire](https://support.maptionnaire.com/hc/en-us/articles/360012580460-Shapefiles-shp), _"it's a geospatial
file format containing vector data such as polygons, lines, and points"_. Which could give the following visualization

![](/images/failed-attempt-getting-direction-without-a-map/shapefile-visualization-sample.png "Figure 9. Sample of visualization using shapefile ([source](https://support.maptionnaire.com/hc/en-us/articles/360012580460-Shapefiles-shp))")

## Setting The Boundary

Now that we had the raw data that could be used to draw the boundary. The data from the government was not a shapefile for
the city but for each "kecamatan" or district. So the result would be similar to what we saw in Figure 9. The logic was
simple, if the latitude and longitude were outside the area it would be rejected.

![](/images/failed-attempt-getting-direction-without-a-map/navigation-flow-chart.png "Figure 10. Navigation feature flow chart")

To test the idea, I used Google Maps [API](https://developers.google.com/maps/documentation/places/web-service) to get the
place's latitude and longitude. Yet first, I need to tackle one more problem: we can't directly compare latitude/longitude to
data stored in shapefile. The shapefile held vector data (lines, points, and polygons). It had coordinates which pointed to
real places, just like latitude and longitude. However, these coordinates weren't the same kind. The vector data in the
shapefile was measured in meters. Suppose we looked for the coordinate of ITS, and we grabbed a map then turned it into a flat
grid and put a ruler on the left side and the bottom side. Just like a basic Cartesian diagram, except the X and Y units were
meters. If I wanted to tell where ITS was in the shapefile, it said _"It is 198,291 meters east of the reference line and about
805,000 meters south of the horizontal line across the middle of the map."_ While in Google Maps it would be answered by
saying, _"Its latitude is -7.2821 and its longitude is 112.7961."_

Knowing this different, I needed to convert either of them so it could be used to check the boundary. How? Based on this [reference](https://desktop.arcgis.com/en/arcmap/latest/manage-data/shapefiles/fundamentals-of-a-shapefiles-coordinate-system.htm),
_"a shapefile doesn't have any information that identifies which coordinate system was used to define its features."_ Which means
I needed to find what coordinate system it was using in the shapefile, so it could be used to calculate the boundary using latitude
and longitude from Google Maps. This critical piece can be found in `.prj` file. Fortunately, the public data included it in
the ZIP file that I downloaded.

I learned that the coordinate system in the shapefile was called **UTM Zone 49S** while Google Maps coordinate system was **WGS 84**.
We could learn more [here](https://www.coordinately.org/learn/utm-coordinate-system). Let's focus on solving the problem. The
boundary could be checked by converting the latitude and longitude to UTM Zone 49S, then it could be known whether it was outside
or inside the area. There was an exception though, one of the bus stop was outside the area covered by the shapefile. It was
Terminal Purabaya. It served people travelling to and from Surabaya. So in this case, I added its coordinate and a 500-meter radius
so origins near the terminal would still be accepted. This made the boundary define the service area rather than the city limits.

## Where Do We Stop?

At this stage, I wanted to rely on Google Maps to give direction. After setting up the boundary, I integrated [another](https://developers.google.com/maps/documentation/routes)
Google Maps API to find the best transit route people could take to reach their destination. I did this because I was eager
to see how my idea would look like despite the limitation of using Google Maps.

I tested the boundary first, how would it response if I input a place outside the covered area. I sent the following request

```json
{
  "origin": "Negev",
  "destination": "Pakuwon Mall"
}
```

![](/images/failed-attempt-getting-direction-without-a-map/test-direction-outside-border.png "Figure 11. Test getting direction from outside city")

Oh cool, it rejected my request. Now let's test another input using one of the bus stop outside the covered area.

```json
{
  "origin": "Terminal Purabaya",
  "destination": "Pakuwon Mall"
}
```

![](/images/failed-attempt-getting-direction-without-a-map/test-direction-inside-border.png "Figure 12. Test getting direction from bus stop outside city")

Look at that, the API response included a list of instructions on where to go, whether walking left or right, the
distance, the unit code of the public transportation, plus the departure time. It's all using local language and easy to read.
It would help people who could't read a map, they could just following the instructions.

Now what if someone looked for direction from their own place within the city and wanted to use public transportation to reach
their destination. Let's pick a hospital this time.

```json
{
  "origin": "Jl. Petemon III",
  "destination": "RS Darmo"
}
```

![](/images/failed-attempt-getting-direction-without-a-map/test-direction-inside-border-from-a-street.png "Figure 13. Test getting direction from a street")

It worked too! The response was much longer than what's shown in Figure 13. There was a single transit from R5 bus to R2 bus,
Google Maps included the instructions in its response. If I put it in a website it would look like this,

![](/images/failed-attempt-getting-direction-without-a-map/rendered-direction-result.png "Figure 14. HTML render of navigation feature")

When I managed to go this far, I was so glad I could make it. This was really like what I had imagined.

## Here Comes A Doubt

I was still aware on Google Maps limitation when suggesting transit route, that experiment was a proof if my idea was possible
to achieve. However, I didn't want to release this yet because of issues that I already mentioned in the [Backlog](#backlog)
section before.

At the time I was doing this experiment, there were two new routes for our public transportations, FD13 and FD14. When I tried
to check in Google Maps, those routes didn't exist yet. Which means, people who lived close to the new bus stop wouldn't be
suggested to wait there. They instead suggested to move, maybe hundred meters away from their place to ride a bus. I didn't
want that to happen.

So I was thinking, what if I just collected all coordinates of each bus stop so I could stop relying on Google Maps to get
direction? The idea was, Google Maps would return only the coordinates for origin and destination. After that, my new feature
would use an algorithm to find nearby bus stops and suggest a bus that would take them to their destination.

## Tell Me How Can I Get It

I went back to consult LLM how could I get list of existing bus stops, hoping to get its latitude and longitude, or
each address, name, and the transportation unit code. I searched in the government website that listed public [data](https://ckan.surabaya.go.id/fa_IR/dataset/?organization=dishub),
reminded myself to keep my composure when seeing HTTP 504 status after minutes of no respond, a frequent blank page, even after
repeated failure status I got a single line of CSV file with nothing to extract. Good heavens!

There was one data that listed the bus station, but it was only the big terminal like about 10 while the roadmap had hundreds of
bus stops. I couldn't find any public data other than instagram [posts](https://www.instagram.com/dishubsurabaya/p/DfqTiecj3ga/)
from government account.

Fine, I decided to use the community roadmap in this case and some instagram posts from government. How? Well, I was curious
how far multimodal LLM could go. So I used the model to extract information from a PDF file and image from instagram posts.
At that time, [Gemini Hydrogen](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/)
was already released and the Gemini app had a [Task mode](https://blog.google/innovation-and-ai/products/gemini-app/tasks-in-gemini-free-new-features/)
feature. I told the model to generate a CSV files that contains a list of bus stop. One CSV for one route only, so in the
end I'd have 14 CSVs in total.

![](/images/failed-attempt-getting-direction-without-a-map/gemini-task-compile-csv.png "Figure 15. Gemini Task to compile CSV from the roadmap PDF file")

The result was good enough. Although it sometimes confused when the route was intertwined with other routes, or
when there was a lot of text close to each other like in Figure 8. So even if the model managed to generate the CSV, I  spent
time to manually check one by one in Google Maps. It took a boring two days. I found some inconsistency on naming between
the community roadmap and the name in Google Maps. There was also an error in the community road map where the bus stop name
order was reversed. After fixing those issues, the dataset was ready to use.

## Meh

After collecting each bus stops and its coordinates, I started to rewrite the feature to find nearby bus stops from origin
and near the destination. I didn't rely on Google Maps but merely coordinates between existing bus stops. Think of a large
blank paper with many pins scattered around as the bus stops. The CSV had information about the direction of the bus stops,
like what was the next bus stop after the current one. So I kind of created an imaginary route between bus stops to reach
its destination.

First test, I checked whether the geoboundary was still working.

```json
{
  "origin": "Tel Aviv",
  "destination": "Pakuwon Mall"
}
```

![](/images/failed-attempt-getting-direction-without-a-map/test-transit-outside-border.png "Figure 16. Test getting nearby bus stops from outside the city")

Geoboundary worked. Checked. Next was getting transit information from bus stop outside the city,


```json
{
  "origin": "Terminal Purabaya",
  "destination": "Pakuwon Mall, Wiyung"
}
```

I added "Wiyung" as the name of the district so it could tell which one I was looking. This was because I was using Places API
from Google Maps. It would mistakenly returned with different mall if I didn't add it. The transit suggestion should be either
took R1 then transit to R2 bus, or took R1 then transit to FD6.

![](/images/failed-attempt-getting-direction-without-a-map/test-transit-inside-border.png "Figure 17. Test getting nearby bus stops from inside the city")

There were many suggestions, though there was one correctly recommendation. It suggested me to take R1 then transit to Feeder
Wirawiri 6 (FD6). The other suggestions were weird, one of the suggestion was to take R1 then transit to FD9 then to R2.

Let's test the real input, just like we tried before.

```json
{
  "origin": "Jl. Petemon III",
  "destination": "RS Darmo"
}
```

The suggestions should be either took R5 then transit to R2 or R5 then took R1.

![](/images/failed-attempt-getting-direction-without-a-map/test-transit-inside-border-from-a-street.png "Figure 18. Test getting nearby bus stops from a street inside the city")

Well, it could correctly suggested which bus we should take. Yet that was not the only suggestion. The rest of suggestions were
not accurate. It suggested to take R5 bus only to stop midway and transit to another R5 which went to opposite direction then took
R2.

Could people actually follow that transit suggestion? The algorithm suggested transit route based two variables: travel distance
and walk distance. Travel distance was how far you'd need to ride the bus, while walk distance was how long you needed to walk
either from origin to bus stop, between transit, or from bus stop to your destination. The problem with the incoherent suggestion
was because the algorithm was missing one data. The road in the map. It couldn't know if the bus would need to take U-turn,
went through one-way, or need to cross a bridge. Beside that, the second test on Figure 17 was not the first suggestion but
second suggestion. While my last test on Figure 18 was the result of first suggestion. How could I determine which one was
the correct one automatically?

Even if the bus routing was fixed, another problem remained: a nearby stop was not always an accessible stop. People would be
puzzled when receiving the recommendation. What if they live in a resident near highway and the nearby bus stop was not the
one across their backyard but near the redisent entrance? There could be a case where near their backyard was a river,
or a lines of skyscraper, or a land of mines. Who knows. This kind of informations couldn't be captured by a mere coordinate.
There was a single missing piece that I didn't realise was so essential to help people navigate the city. A direction. How could
I give direction to people when my map had no direction at all?

## Back To Basic

I was aware there were a lot of alternative like LeafletJS, OpenStreet and something similar which used by others. Yet I still
couldn't find the best way to give direction for people who couldn't read a map. Instead of brute-forcing ideas to solve the problem,
I focus on a smaller problem that I found on existing alternatives.

![](/images/failed-attempt-getting-direction-without-a-map/terminal-joyoboyo.png "Figure 19. Terminal Joyoboyo information")

Notice the colorful rectangles with text like 6A/6B, 9A/9B on "Bus" section in Figure 19? Those were a list of public transportation unit that stopped
at [Terminal Joyoboyo](https://maps.app.goo.gl/moRCdhqCMRTgwev19). Can we look at where 6A/6B stop next?

![](/images/failed-attempt-getting-direction-without-a-map/terminal-joyoboyo-6a-route.png "Figure 20. Terminal Joyoboyo arrival schedule")

Well, I tried to click at the rectangle which I thought was a button yet apparently it wasn't. I could only find its arrival time
at Terminal Joyoboyo as shown in Figure 20. While in the community website like tfsurabaya.web.id and klacak.id we could get
a list of stops for particular route in the website. The most interesting to me was from tfsurabaya.web.id where we could
set origin dan destination then it would draw the route in the map including the transit information.

![](/images/failed-attempt-getting-direction-without-a-map/tfsurabaya-transit-guide.png "Figure 21. TFSurabaya transit guide")

This was practically my end goal excluding the interactive map. They were getting a head start. Though some of the transit
suggestion was a bit ineffective. For example when taking bus from Graha Famili A stop to ITS we should just take R2 bus but
the web suggested to take FD5 then transit to R2. The search also limited to bus stops instead of people current location.
However, the result was still promising since it was including the live tracking of the bus. I happened to join a community where
some of the member were also part of [TFSurabaya](https://www.instagram.com/tfsurabaya) community, yet I haven't met them after
several gatherings. I wanted to learn more how they made it.

While they were solving the bigger problem, I focused on a smaller one, static information that could be indexed by search engine
and LLM. Not exciting since other platform like [moovit](https://moovitapp.com/index/en/public_transit-line-r2-Surabaya-4524-2843701-326923619-0)
was already solved it and more trusted by search engine. Yet I did this as the groundwork once I had a better idea. This would
let people search for bus stops for now and knew what bus stopped there and where it would take them. Later, if I found a better
approach for the navigation feature, they would be able to get suggestion from their current position on where to go. The
suggestion could also be tweaked so they could reach their destination safely. Preventing the case of PTC B's stop occured.

For now, the idea was simple: people come to the website, then they have 3 options. First they could type the bus stop they were
looking for and it would filter all bus that stopped there. The data was cached in local so the result should return in less
than a second.

![](/images/failed-attempt-getting-direction-without-a-map/redesign-website-for-transit-feature.png "Figure 22. Redesign page for transit feature")

When javascript was disabled, the website still rendered but the search feature wouldn't work. They still had the second
option. Which was by clicking any of the bus stop list to get a full preview where it stopped and what other bus they could
take for transit.

![](/images/failed-attempt-getting-direction-without-a-map/list-of-r1-stops.png "Figure 23. List of R1 stops")

In case they prefer to read the roadmap without internet access, they could download it from the website which redirect
them to Google Drive that was maintained by the community.

![](/images/failed-attempt-getting-direction-without-a-map/button-to-download-map.png "Figure 24. A button to download roadmap in PDF")

So that was it. Nothing fancy here. Just a basic website with text and links. No Google Maps API, just a plain JSON being cached
in local. No sophisticated algorithm to find the shortest transit route. Just keyword filtering and list of text. There were
so much things I didn't know and couldn't comprehend yet to build a useful guidance for people to use public transportation.

## Off The Record

There was substantial effort from the community to solve problem with low-tech solution like creating a poster and attached
it in the bus stop so people knew which bus would come and where it would take them. They even donated benches for people to
sit down and a DIY canopy so people would be covered from sunlight and rain while waiting for a bus. People were trying to help
other people with their capacity to make taking a public transportation a more convenient experience. See their action [here](https://www.instagram.com/tfsurabaya).

They were the one that inspired me to make a contribution. I liked commuting with public transportation, and learned from other
people's story while we rode the bus. Many people, even those who own cars enjoyed riding a bus. However, there still many things
that could be improved. My capacity here was to help providing them accessible information digitally. The government used instagram
as their channel to share latest route and built a mobile apps. The community drew integrated roadmap and shared it in PDF,
they also built a website that tracked the bus with interactive map. While I focused on a subtler problem, it was not always
a lack of information. Sometimes the information existed, but people still struggled to make sense of it at the bus stop.
I saw that making information easier to digest was worth doing.
