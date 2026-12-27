---
layout: 'blog.njk'
title: "Failed Attempt: Getting Direction Without A Map"
description: How I tried to build text-based Surabaya transit directions without a routing API, why stop coordinates alone failed, and what I built instead.
tags: blog
date: 2026-12-27
---

# Failed Attempt: Getting Direction Without a Map

I've been working on a feature for my [website](https://di-surabaya.com/) to provide information about public transportation
in a city where I live. The website already has a link to download the latest public transportation roadmap in PDF format.
However, a mere PDF file is not enough since not everyone can easily recognise the route just by looking at the map. When I was
standing near the bus stop, I often heard people asking the route for specific bus, when will the bus come, which bus should
take them to their destination, even asked whether the bus they had been waiting for will stop at where they stand. One of them
admitted they got the roadmap but didn't know what to look for.

I thought the map was so clear, but why was it confusing for others? I'd also been using Google Maps to get transit information
like everyone else. Yet over time, I realised some of those suggestions could put people's lives at risk, for example, some suggestions
told people to drop at a bus stop and then cross a street with moderate-speed traffic without a zebra crossing or pedestrian
overpass. I didn't find any way to suggest a better route for transit in the application.

From that moment, I attempted to simplify the roadmap with more reliable and safer transit information. Instead of creating an
interactive roadmap like Google Maps, I made a sequence of text that guided readers where to wait, which unit to ride, and
where to drop. I initially used a maps provider's free quota, but I didn't want to pay for a hobby project, so I began looking
for alternatives.

I'm writing this for myself about how I built the feature, what I tried along the way, and why it still failed when I stopped
relying on a maps provider for routing.

![Schematic public transportation map of Surabaya showing color-coded bus and feeder routes, stop labels, and a legend listing Suroboyo Bus, Feeder Wirawiri, Trans Jatim, and Bus Bandara DAMRI lines](/images/failed-attempt-getting-direction-without-a-map/cropped-roadmap.png "Figure 1. Public transportation roadmap ([source](https://drive.google.com/file/d/1ItGg1wTeG_AGRnDy7ou7pl6NY2oATm0S/view?pli=1))")

## Backlog

This idea had been in my mind for a year. Building a website to inform people how to use public transportation to navigate
around the city. Back then, I hadn't found an LLM could give a straight answer about which bus stop I need to go, and where would
I need to take transit. There were existing alternatives, people could find it using their preferred maps provider, and
there were also mobile apps created by the government to track the bus and show the roadmap. However, I found the following
issues with existing alternatives:

1. The existing maps provider couldn't provide accurate estimates of bus arrival time.
2. Transit routes in existing map providers could be out of sync from reality. There was a time when the bus stopped not where
it should be.
3. Some people use map applications frequently but can't read it. They only use the navigation feature to get directions.
4. The government released mobile apps, but it was limited to a specific operating system.
5. Since this information was public, I personally felt that the mobile apps were restricting access to it, despite the benefits
of features such as GPS tracking.
6. It's not uncommon for people to use mobile devices with outdated operating systems, limited hardware specifications, or
even insufficient storage space.

These issues were the reason why I wanted to simplify the maps and put them on the website. A website could be accessed on
mobile and desktop. Since it only showed texts and images, any browser could support it. However, my only hurdle was that
I couldn't get the latest transit route through the API used by the government's mobile apps. I could only use the PDF file,
extract information from it, look for what was new and changed. At that time, I didn't have a lot of time to do it manually. So
it ended up as an idea only.

A few months later, I saw people in LinkedIn showcasing their craft using LLMs. A friend in a group chat suggested me to
checkout a website. It was a live-tracking [website](https://opentransum.randspace0.com/) of public transportation in almost
every region, except my city. It showed the map, but didn't track bus movements. Weeks later, I stumbled upon
yet another website. This time, it was specifically focused on public transportation in my city. There were TWO of them,
klacak.id and tfsurabaya.web.id. Both had a live-tracking feature of the public transportation movements in an interactive map.
Someone had already solved the live-tracking problem! People would no longer have to rely on mobile apps to estimate
bus arrival times. Did that solve everything?

![Screenshot of tfsurabaya.web.id displaying route 2 (PNR Mayjend to Balai Kota) on an interactive street map, with a left sidebar listing stops, transfer badges, and live vehicle statuses showing WW84 and WW88 stopped at 0 km/h.](/images/failed-attempt-getting-direction-without-a-map/tfsurabaya-web.png "Figure 2. Screenshot of tfsurabaya.web.id")

## Rumination

Well, partly. I explored their websites, admiring how the animated vehicle teleported by a few inches periodically, and how they
even put an estimated speed for each vehicle. We could click each bus stop represented as dots and saw the transit information.
I started to think there was no point to continue my idea. Until I tried to look for the navigation feature.

Unlike Google Maps, where we can search our destination and see which stops we need to drop by. The website didn't have that
yet. We needed to know which bus would stop near our destination. That meant we had to open each route and checked whether it
was the route we were looking for.

Knowing that someone could make a custom map with live-tracking feature, there was no reason to think it was not possible.
I emailed one of the creators to ask whether they had an API that I could use for my website. Although I could see the request
through my browser, I should ask them first whether I could use it. No response after a week. I didn't wait any longer,
so I decided to test my idea independently.

![Screenshot of klacak.id showing route 8 (TOW to UNESA) with a vertical stop list and transfer badges on the left, and an interactive map on the right with a popup displaying vehicle WW49 moving at speed 10.](/images/failed-attempt-getting-direction-without-a-map/klacak-web.png "Figure 3. Screenshot of klacak.id")

## Being Pragmatic

Their websites solved many of the issues that I mentioned, except the third one. People who couldn't read the map wouldn't be able to
use it. So my idea was much simpler: people typed their origin and destination, then received a list of steps to follow.
No interactive map or animated bus. Just neatly organised text.

![Flowchart showing the navigation feature user flow: from Enter homepage to Go to bus route page, branching either to View the map file and Download map file, or to Input destination and origin and Get suggestions of nearby bus stops.](/images/failed-attempt-getting-direction-without-a-map/experimental-user-flow.png "Figure 4. User flow for navigation feature")

As we can see in Figure 4, the new feature will be a dedicated page to help user navigate using public transportation around
the city. People who visited the website could also download the PDF map file if they preferred to navigate offline. There are
several problems that need to be addressed before adding the navigation feature.

### The Fastest Route, Yet an Unsafe Stop

When I wanted to go somewhere by a bus, I looked at the map to find nearby bus stop that would take me there. Usually I
compared Google Maps' suggestions with the roadmap in the PDF. Quite often, Google Maps could help me find the best
route. However, in some cases, there was a better route that was not part of its suggestions.

![Google Maps transit directions from ITS to Pakuwon Mall Surabaya showing a 6-minute walk to ITS stop, a 39-minute (24-stop) ride on bus R2 to PTC B, and a 5-minute walk to the mall, totaling 1 hr 5 min at IDR 6,200.](/images/failed-attempt-getting-direction-without-a-map/transit-its-pakuwon.png "Figure 5. Transit suggestion from ITS to Pakuwon Mall")

Let's take a look at Figure 5. I picked a random origin at a university named [ITS](https://www.its.ac.id/en/) and the
destination was [Pakuwon Mall](https://pakuwonmall.com/). The bus stop at ITS was used by four bus routes, yet only one
route would take people to Pakuwon Mall. In this case, Google Maps was able to suggest the fastest route and which bus we
needed to take.

While R2 was indeed the best route to reach Pakuwon Mall, Google Maps missed a subtle detail that often caused people faced a
bigger hurdle after dropping from the last stop.

![Zoomed-in Google Maps view showing bus R2 dropping passengers at the PTC B stop, with a dotted walking path crossing the road to reach Pakuwon Mall Surabaya across the street.](/images/failed-attempt-getting-direction-without-a-map/transit-its-pakuwon-last-stop.png "Figure 6. Close-up of Google Maps instructing riders to get off at PTC B and walk across to Pakuwon Mall")

Notice "PTC B" in Figure 6? That was where Google Maps suggested people to drop from the bus. At a glance, that made sense
since the mall was just across from the bus stop. They could just walk, right?

![Google Street View at 3 Jl. Mayjend. Jonosewojo looking across a wide, busy multi-lane road with cars and motorcycles toward Pakuwon Mall's high-rise buildings, showing no crosswalk or pedestrian overpass.](/images/failed-attempt-getting-direction-without-a-map/pakuwon-bus-stop-streetview.png "Figure 7. Street View at PTC B stop")

_"Ey yo! Why do we drop here!?"_ that was my reaction when I checked the last stop in Google Maps. The building across from the
stop in Figure 7 was Pakuwon Mall, but that street wasn't meant for pedestrian to cross. A lot of moderate-speed traffic,
no zebra crossing, and no pedestrian overpass. People who had never ridden a bus before always got tricked to drop here,
then faced with a bigger hurdle to risk their lives as the fun awaited before their eyes. Just because Google Maps told them
so.

So what did people learn from Google Maps? Let's take a look at the roadmap created by community based on updates from the
government.

![Annotated section of the community transit roadmap near Pakuwon Mall with two red arrows: one pointing to the stop next to Graha Family Barat labeled "Google Maps suggested to get off here," and another pointing to the dedicated stop beside Pakuwon Mall and PTC labeled "Where people usually get off."](/images/failed-attempt-getting-direction-without-a-map/pakuwon-bus-stop-roadmap.png "Figure 8. Roadmap of bus stop near Pakuwon Mall")

In Figure 8, the route for bus R2 was the one people took to reach Pakuwon Mall from ITS. The label pointed to the stop
suggested by Google Maps. In reality, there was another bus stop that was much closer to Pakuwon Mall so people didn't need
to risk their lives crossing the roundabout. However, as shown on the roadmap, the bus had to continue farther before making
a U-turn to where people usually dropped, the dedicated bus stop for Pakuwon Mall.

That was the challenge when relying on Google Maps for finding transit route: some suggestions were a bit off. I tried to
report the issue but couldn't find a way to do it.

### How Should I Measure a City?

The next problem here was how to limit the search to the city area. I was so naive and thought I needed to index all
street names, districts, and places in the city. The plan was to scour the government public data and hope for the best.

Wait, why didn't I ask a second opinion from something that had already slurped up most of the information on the internet,
an LLM?

It suggested considering a geoboundary. I didn't stop at one model; I asked three frontier models from different companies.
They suggested the same thing. Other people who had dealt with map applications might have thought the answer was pretty obvious,
yet here I was, being clueless about how to deal with a map on a computer.

When dealing with a map, I needed to be able to measure it first so I could set a boundary. Otherwise, it would be hard to
describe it formally in code. In this case, I used latitude and longitude to represent a location. Pretty common.
From here, I could determine whether a certain point was outside or inside the boundary. Yet how to 'draw' this boundary on
a map?

I didn't know what I was looking for so I went back to LLM to ask for suggestions. It pointed me to a website operated by
the government that stored [public data](https://ckan.surabaya.go.id/id/dataset/peta-batas-administrasi-kecamatan)
for each district in my city. The file that I needed to draw the boundary was called _**shapefile**_ which uses `.shp` format.
Quoting from [maptionnaire](https://support.maptionnaire.com/hc/en-us/articles/360012580460-Shapefiles-shp), _"it's a geospatial
file format containing vector data such as polygons, lines, and points"_. It could create the following visualization:

![Sample shapefile visualization showing adjacent translucent, multi-colored polygon boundaries overlaid on a grayscale base map.](/images/failed-attempt-getting-direction-without-a-map/shapefile-visualization-sample.png "Figure 9. Example of administrative boundary polygons rendered from a shapefile ([source](https://support.maptionnaire.com/hc/en-us/articles/360012580460-Shapefiles-shp))")

## Setting The Boundary

Now that we had the raw data that could be used to draw the boundary, the data from the government was not a shapefile for
the whole city, but for each "kecamatan" or district. So the result would be similar to what we saw in Figure 9. The logic was
simple: any point outside the area would be rejected.

![Flowchart of backend validation logic: check input length (return HTTP 400 if not between 2 and 39 characters), fetch latitude and longitude, check geo-boundary against Surabaya or Terminal Purabaya (return HTTP 422 if outside), and then find nearby bus stops.](/images/failed-attempt-getting-direction-without-a-map/navigation-flow-chart.png "Figure 10. Navigation feature flow chart")

To test the idea, I used Google Maps [API](https://developers.google.com/maps/documentation/places/web-service) to get the
place's latitude and longitude. Yet first, I needed to tackle one more problem: we couldn't directly compare latitude/longitude to
data stored in a shapefile. The shapefile held vector data (lines, points, and polygons). It had coordinates which pointed to
real places, just like latitude and longitude. However, these coordinates weren't the same type. The coordinates in this
shapefile were measured in meters. Suppose we wanted to locate ITS in the shapefile. Imagine grabbing a map, turning it into
a flat grid, and putting a ruler along the left and bottom edges. Just like a basic Cartesian diagram, except the X and Y units
were meters. To locate ITS in the shapefile, the coordinates would read as _"It is 198,291 meters east of the reference line
and about 805,000 meters south of the horizontal line across the middle of the map."_ While Google Maps would express
the location as _"Its latitude is -7.2821 and its longitude is 112.7961."_

Knowing that the two were different, I needed to convert one set of coordinates so they could be compared. How? Based on this [reference](https://desktop.arcgis.com/en/arcmap/latest/manage-data/shapefiles/fundamentals-of-a-shapefiles-coordinate-system.htm),
_"a shapefile doesn't have any information that identifies which coordinate system was used to define its features."_ That meant
I needed to find out what coordinate system it was using in the shapefile, so it could be used to calculate the boundary using latitude
and longitude from Google Maps. This critical piece could be found in the `.prj` file. Fortunately, the public data included
it in the ZIP file that I downloaded.

I learned that the coordinate system in the shapefile was called **UTM Zone 49S** while Google Maps' coordinate system was **WGS 84**.
We could learn more [here](https://www.coordinately.org/learn/utm-coordinate-system). Let's focus on solving the problem. I could
check whether a point fell inside or outside the boundary by converting its latitude and longitude to UTM Zone 49S. There was
an exception though, one of the bus stops was outside the area covered by the shapefile. It was Terminal Purabaya. It served
people travelling to and from Surabaya. So in this case, I added its coordinate and a 500-meter radius so origins near the
terminal would still be accepted. This made the boundary define the service area rather than the city limits.

## Where Do We Stop?

At this stage, I wanted to rely on Google Maps to give direction. After setting up the boundary, I integrated [another](https://developers.google.com/maps/documentation/routes)
Google Maps API to find the best transit route people could take to reach their destination. I did this because I was eager
to see how my idea would look like despite the limitations of using Google Maps.

I tested the boundary first: how would it respond if I entered a place outside the service area? I sent the following request

```json
{
  "origin": "Negev",
  "destination": "Pakuwon Mall"
}
```

![API client screenshot of a POST request to /functions/v1/directions with origin "Negev" and destination "Pakuwon Mall", returning HTTP 404 Not Found with the error "Could not resolve 'Negev'".](/images/failed-attempt-getting-direction-without-a-map/test-direction-outside-border.png "Figure 11. Test getting direction from outside service area")

Oh cool, it rejected my request. Now let's test another input using one of the bus stops outside the service area.

```json
{
  "origin": "Terminal Purabaya",
  "destination": "Pakuwon Mall"
}
```

![Annotated API client response (200 OK) for a POST request from Terminal Purabaya to Pakuwon Mall, with arrows highlighting JSON fields for instruction, walk distance (0.022 km), unit code (12A / 12B), and departure time.](/images/failed-attempt-getting-direction-without-a-map/test-direction-inside-border.png "Figure 12. Test getting direction from bus stop outside city")

Look at that! the API response included a list of instructions on what to do, including the distance, the unit code of the
public transportation, plus the departure time. It was all using local language and easy to read. It would help people who
couldn't read a map, they could just simply follow the instructions.

Now what if someone looked for directions from their current location within the service area and wanted to use public transportation
to reach their destination. Let's pick a hospital this time.

```json
{
  "origin": "Jl. Petemon III",
  "destination": "RS Darmo"
}
```

![API client response (200 OK) for a POST request from Jl. Petemon III to RS Darmo, showing numbered JSON steps with Indonesian walking directions, distances in kilometers, and the start of a bus transit step.](/images/failed-attempt-getting-direction-without-a-map/test-direction-inside-border-from-a-street.png "Figure 13. Test getting direction from a street")

It worked too! The response was much longer than what's shown in Figure 13. There was a single transfer from R5 to R2, Google
Maps included the instructions in its response. If I put it on a website, it would look like this:

![Rendered HTML directions page titled "Rekomendasi Rute" for a trip from Jalan Petemon III to RS Darmo, displaying a summary (11.29 km, 56 min 50 sec, 1 transfer, 18 stops) followed by numbered walking steps with landmarks and bus legs on R5 and R2.](/images/failed-attempt-getting-direction-without-a-map/rendered-direction-result.png "Figure 14. HTML render of navigation feature")

When I managed to go this far, I was so glad that I could make it. This was really like what I had imagined.

## Here Comes A Doubt

I was still aware of Google Maps' limitations when suggesting transit route, and that experiment was a proof that my idea was
possible to achieve. However, I didn't want to release this yet because of issues that I already mentioned in the [Backlog](#backlog)
section.

At the time I was doing this experiment, there were two new public transportation routes, FD13 and FD14. When I tried
to check in Google Maps, those routes didn't exist yet. This meant people living near the new bus stops wouldn't be
told to wait there. It would instead suggested that they walk perhaps a hundred meters from their home to catch a bus. I didn't
want that to happen.

So I was thinking, what if I just collected the coordinates of every bus stop so I could stop relying on Google Maps to get
directions? The idea was that Google Maps would return only the coordinates for origin and destination. After that, my new feature
would use an algorithm to find nearby bus stops and suggest a bus that would take them to their destination.

## Tell Me How Can I Get It

I went back to ask an LLM how could I get list of existing bus stops, hoping to get their coordinates, or each stop's address,
name, and transportation unit code. I searched on the government website that listed public [data](https://ckan.surabaya.go.id/fa_IR/dataset/?organization=dishub),
reminded myself to keep my composure when seeing HTTP 504 status after minutes of no response, a frequent blank page, and after
repeated failure statuses I got a single line of CSV file with nothing to extract. Good heavens!

There was one data that listed the bus station, but it included only the large terminal: around ten of them, while the roadmap
had hundreds of bus stops. I couldn't find any public data other than Instagram [posts](https://www.instagram.com/dishubsurabaya/p/DfqTiecj3ga/)
from government's account.

Fine, I decided to use the community roadmap in this case and some Instagram posts from government. How? Well, I was curious
how far multimodal LLM could go. So I used the model to extract information from a PDF file and images from Instagram posts.
At that time, [Gemini Hydrogen](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/)
was already released and the Gemini app had a [Task mode](https://blog.google/innovation-and-ai/products/gemini-app/tasks-in-gemini-free-new-features/)
feature. I told the model to generate CSV files containing a list of bus stops. One CSV per route, so in the end I'd have 14
CSVs in total.

![Screenshot of Gemini's Task mode showing a prompt asking to populate google_maps_name columns for Suroboyo Bus R1, R2, and R4 CSV files, followed by Gemini's confirmation and downloadable CSV chips.](/images/failed-attempt-getting-direction-without-a-map/gemini-task-compile-csv.png "Figure 15. Gemini Task to compile CSV from the roadmap PDF file")

The result was good enough. Although the model sometimes became confused when routes were intertwined with other routes, or
when there was a lot of text close to each other like in Figure 8. So even if the model managed to generate the CSV, I spent
time manually checking each stop in Google Maps. It took two boring days. I found some inconsistencies in naming between
the community roadmap and Google Maps. There was also an error in the community roadmap where the order of bus stop names
was reversed. After fixing those issues, the dataset was ready to use.

## Meh

After collecting the coordinates of each bus stop, I started to rewrite the feature to find bus stops near the origin
and destination. I no longer relied on Google Maps for routing, only coordinates between existing bus stops. Think of a large
blank piece of paper with many pins scattered around as the bus stops. The CSV contained information about the order of the bus
stops, like which stop came next. So I kind of created an imaginary route between bus stops toward their destination.

For the first test, I checked whether the geoboundary was still working.

```json
{
  "origin": "Tel Aviv",
  "destination": "Pakuwon Mall"
}
```

![API client screenshot of a POST request to /functions/v1/transit with origin "Tel Aviv" and destination "Pakuwon Mall", returning HTTP 422 Unprocessable Entity with the error "Origin is outside the service area".](/images/failed-attempt-getting-direction-without-a-map/test-transit-outside-border.png "Figure 16. Test getting nearby bus stops from outside the service area")

The geoboundary was still working. Next, getting transit information from bus stop outside the city,

```json
{
  "origin": "Terminal Purabaya",
  "destination": "Pakuwon Mall, Wiyung"
}
```

I added "Wiyung" as the name of the district so it could tell which mall I meant. This was because I was using the Places API
from Google Maps. It would mistakenly return a different mall if I didn't add it. The expected transit suggestion was either
to take R1 then transfer to R2 bus, or to take R1 then transfer to FD6.

![API client response (200 OK, 14.2 KB) for a POST request to /functions/v1/transit from Terminal Purabaya to Pakuwon Mall, Wiyung, showing a 1-transfer recommendation taking Suroboyo Bus R1 from Dukuh Menanggal to Terminal Joyoboyo, then Feeder Wirawiri route 6.](/images/failed-attempt-getting-direction-without-a-map/test-transit-inside-border.png "Figure 17. Test getting nearby bus stops from outside the city")

There were many suggestions, though there was one correct recommendation. It suggested me to take R1 then transit to Feeder
Wirawiri 6 (FD6). The other suggestions were weird, one of the suggestions was to take R1 then transit to FD9 then to R2.

Let's test the real input, just like we tried before.

```json
{
  "origin": "Jl. Petemon III",
  "destination": "RS Darmo"
}
```

The expected suggestions were either to take R5 then transfer to R2, or to take R5 and then R1.

![API client response (200 OK, 7.9 KB) for a POST request to /functions/v1/transit from Jl. Petemon III to RS Darmo, showing a 1-transfer JSON recommendation using Suroboyo Bus R5 from Wonorejo to Tunjungan, then R1 inbound.](/images/failed-attempt-getting-direction-without-a-map/test-transit-inside-border-from-a-street.png "Figure 18. Test getting nearby bus stops from a street inside the city")

Well, it correctly suggested which bus we should take. Yet that was not the only suggestion. The remaining suggestions were
not accurate. It suggested to take R5 only to stop midway, transferring to another R5 which went to opposite direction, and
then taking R2.

Could people actually follow that transit suggestion? The algorithm suggested transit routes based on two variables: travel
distance and walking distance. Travel distance was how far you'd need to ride the bus, while walking distance was how long you
needed to walk either from origin to bus stop, between transfers, or from bus stop to your destination. The incoherent suggestion
occured because the algorithm was missing one key input. The road in the map. It couldn't know whether the bus would need to make
a U-turn, travel along a one-way street, or cross a bridge. Besides that, in the second test shown in Figure 17, the correct
suggestion appeared in the second rather than first suggestion. While my last test in Figure 18 was the result of first suggestion.
How could I determine which one was the correct one automatically?

Even if the bus routing was fixed, another problem remained: a nearby stop was not always an accessible stop. People would be
puzzled when receiving the recommendation. What if they live in a residential area near highway and the nearby bus stop was
not the one across their backyard but near the resident entrance? There could be a river behind their backyard, or a row of
skyscrapers, or a land of mines. Who knows. This kind of information couldn't be represented by mere coordinate. There was a
single missing piece that I didn't realise was so essential to help people navigate the city. A direction. How could I give
direction to people when my map had no direction at all?

## Back To Basic

I was aware there were alternatives tools such as LeafletJS, OpenStreet and something similar which used by others. Yet I still
couldn't find the best way to give directions to people who couldn't read a map. Instead of brute-forcing ideas to solve the
problem, I focused on a smaller problem that I found on existing alternatives.

![Google Maps listing for Terminal Intermoda Joyoboyo displaying its address, map location, and a "Bus" section filled with color-coded route badges such as 6A/6B, 9A/9B, FD3A/FD3B, FD4A/FD4B, and R1, above a departure schedule button.](/images/failed-attempt-getting-direction-without-a-map/terminal-joyoboyo.png "Figure 19. Terminal Intermoda Joyoboyo on Google Maps showing color-coded bus route badges")

Notice the colorful rectangles with text like 6A/6B, 9A/9B in the "Bus" section in Figure 19? Those were a list of public transportation
units that stopped at [Terminal Joyoboyo](https://maps.app.goo.gl/moRCdhqCMRTgwev19). Can we look at where 6A/6B stop next?

![Google Maps schedule list for Terminal Intermoda Joyoboyo showing upcoming arrival times and frequencies for multiple routes, including 6A/6B at 09.49, 09.51, 09.56, and 10.04, with no option to inspect upcoming stops.](/images/failed-attempt-getting-direction-without-a-map/terminal-joyoboyo-6a-route.png "Figure 20. Terminal Joyoboyo arrival schedule in Google Maps")

Well, I tried to click on the rectangle which I thought was a button yet apparently it wasn't. I could only find its arrival time
at Terminal Joyoboyo as shown in Figure 20. On the community website like tfsurabaya.web.id and klacak.id, we could see
a list of stops for a particular route. The most interesting feature to me was from tfsurabaya.web.id where we could set our
origin dan destination then it would draw the route on the map, including the transit information.

![Screenshot of the TFSurabaya journey planner routing from Babatan A to Amir Hamzah A (9.9 km, 3 routes: 6 to R2 to 2), with step-by-step stop lists on the left and the plotted route on an interactive map on the right.](/images/failed-attempt-getting-direction-without-a-map/tfsurabaya-transit-guide.png "Figure 21. TFSurabaya transit guide")

This was practically my end goal, minus the interactive map. They were getting a head start. Though some of the transit
suggestions were a bit inefficient. For example, when taking bus from Graha Famili A stop to ITS, we could have taken R2, but
the website suggested taking FD5 then transferring to R2. The search was also limited to bus stops instead of people's current
locations. However, the result was still promising because it included live bus tracking. I happened to join a community
where some of the member were also part of [TFSurabaya](https://www.instagram.com/tfsurabaya) community, yet I hadn't met
them after several gatherings. I wanted to learn more how they made it.

While they were solving the bigger problem, I focused on a smaller one, static information that could be indexed by search engines
and LLMs. Not exciting since other platform like [moovit](https://moovitapp.com/index/en/public_transit-line-r2-Surabaya-4524-2843701-326923619-0)
had already solved thhis problem and were more trusted by search engines. Yet I did this as groundwork until I had a better idea.
This would let people search for bus stops for now and know which buses stopped there and where they went. Later, if I found
a better approach for the navigation feature, they would be able to get suggestion about where to go based on their current position.
The suggestion could also be adjusted so people could reach their destination safely. Preventing another case like the one at
the PTC B's stop.

For now, the idea was simple: people would come to the website, and have 3 options. First they could type the bus stop they were
looking for and it would filter all buses that stopped there. The data was cached locally so the results would return in less
than a second.

![Screenshot of the redesigned transit web page featuring a "CARI HALTE" search box at the top, followed by a clean list of Suroboyo Bus routes (R1, R2, R4, R5) and Feeder Wirawiri route 2 with stop counts and route endpoints.](/images/failed-attempt-getting-direction-without-a-map/redesign-website-for-transit-feature.png "Figure 22. Redesign page for transit feature")

When Javascript was disabled, the website was still rendered but the search feature wouldn't work. They still had the second
option: clicking any of the bus stop list to get a full preview where it stopped and which other buses they could transfer to

![Route detail page for Suroboyo Bus R1 (Terminal Purabaya to Tanjung Perak) showing numbered outbound stops with transfer badges (such as Transit ke R4, R9, and R12) and individual Google Maps links.](/images/failed-attempt-getting-direction-without-a-map/list-of-r1-stops.png "Figure 23. List of R1 outbound stops in a static page")

In case they preferred to read the roadmap without internet access, they could download it from the website which redirected
them to Google Drive that was maintained by the community.

![Bottom of the transit web page showing Feeder Wirawiri routes 12 to 14 above a "PETA RESMI" section with a bordered "Peta Rute (PDF)" button for viewing or downloading the offline bus map.](/images/failed-attempt-getting-direction-without-a-map/button-to-download-map.png "Figure 24. Offline PDF roadmap download button at the bottom of the redesigned transit page")

So that was it. Nothing fancy here. Just a basic website with text and links. No Google Maps routing API, just a plain JSON
being cached locally. No sophisticated algorithm to find the shortest transit route. Just keyword filtering and a list of text.
There were so many things I didn't know and couldn't comprehend yet to build a useful guidance for people to use public transportation.

## Off The Record

There was substantial effort from the community to solve the problem with low-tech solutions like creating posters and attaching
them at bus stops so people knew which bus would come and where it would take them. They even donated benches for people and
built a DIY canopy so people could sit and covered from sunlight and rain while waiting for a bus. People were trying to help
other people with their resources to make taking public transportation a more convenient experience. See their actions [here](https://www.instagram.com/tfsurabaya).

They were the ones who inspired me to make a contribution. I liked commuting with public transportation, and learned from other
people's stories while we rode the bus. Many people, even those who own cars, enjoyed riding a bus. However, there were still
many things that could be improved. The government used Instagram to share latest route and built mobile apps. The community
drew an integrated roadmap and shared it as a PDF. They also built a website that tracked buses on an interactive map. I focused
on a subtler problem: it was not always a lack of information. Sometimes the information existed, but people still struggled
to make sense of it at the bus stop. I saw that making information easier to digest was worth doing.
