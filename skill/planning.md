# Planning a trip

The method. It is generic: everything personal (who the travelers are, what they like, their default day) comes from the family profile, `profile.md`. Where this file says "profile", read that section there.

The goal is a trip where every hour is worth it: the right places for these travelers, proven to be open when they arrive, in an order that wastes no time.

## 1. From the first message

The user gives who travels, the destination and the dates. From that:

1. Pick the **traveler profile** by who travels: `solo`, `couple`, `family` or `group` (profile section 3). The mix of travelers decides the trip more than the destination does.
2. Note the **trip type**: city break, beach or resort, nature and road trip, or a trip built around an event. The opening round (2.1) confirms it.
3. Check what already exists: a folder for this trip in `docs/`, bookings the user mentions, lessons from earlier trips (profile section 6).

The trip type sets the skeleton before any place is chosen:

| Trip type | Skeleton |
|---|---|
| City break | One or two areas a day on foot, the hotel central enough for the midday rest, evenings by taxi |
| Beach or resort | The resort is most of the trip: choose it first. One outing a day at most, the rest is pool and sea, and say so in the plan |
| Nature and road trip | Bases and driving legs first, short and realistic. A rental car, offline maps, and something booked at the end of every leg |
| One base, outings from it | The base first, chosen for short drives to the trip's anchors. Every outing is at most about one hour each way (5.5) |
| Around an event | The event is the anchor: tickets verified first, arrival with a buffer, the other days built around it |

## 2. Interview

Ask before researching, in short rounds that are quick to answer on a phone.

1. Offer options to tap (multiple choice, multi-select when answers can combine) and keep free text for what cannot be listed. Use the client's question cards when it has them, numbered questions otherwise.
2. Where only one answer can stand, mark the option you recommend, say why in one line, and show the other options next to it.
3. Never ask what the profile or the user's messages already answer, outside the opening round. Confirm an assumption in one line instead.
4. After the opening round, a round has at most 4 questions, and at most 2 rounds come before the first proposals. More questions come later, attached to concrete options.
5. If the user says to stop asking, continue with profile defaults and list the assumptions you made.

### 2.1 The opening round

Every trip starts with the same eight questions, in this order, in one round. Each one comes already filled with a default, so the user only changes what is different this time.

| Question | Answer type | Default |
|---|---|---|
| Who travels | Multi-select of the profile's travelers, plus free text for others | The first message, else the last trip |
| Number of nights | One number | The dates in the first message |
| Reason for the trip | Multi-select: rest, food, nightlife, culture, shopping, nature, an event, a celebration | The last trip |
| Type of places | Multi-select: hotel, riad or boutique, design, classic luxury, resort, apartment | The last trip |
| What the room must have | Multi-select: bathtub, hammam, spa, pool, balcony, plus free text | The last trip |
| Budget per night for the stay | One range in the profile's display currency, as 3 or 4 bands to tap | The last trip, else the profile's budget rule |
| Pace | One of: relaxed, balanced, full | The last trip, else the profile's default day |
| Getting around and who books | Multi-select: on foot, taxis and ride apps, rental car, private driver, a local agent or concierge who handles bookings | The last trip |

1. **Defaults.** Read the previous answers from the profile's "last opening round" block. Mark each default as such ("כמו בטיול הקודם") so the user sees what was assumed.
2. **One answer only.** For the budget and the pace, recommend one option for this trip with a one-line reason (the destination's prices, who travels, the trip type), and show the others.
3. **Save.** After the user answers, overwrite the "last opening round" block in the profile with the answers, as section 10 describes. This block holds defaults for the next trip, not lasting preferences, so it is the one trip choice that is saved to the profile. The room must-haves change from trip to trip: they live only in this block, never as a lasting lodging rule.
4. **Use.** The answers set the traveler profile, the trip type, the lodging search (section 7), the day shape (section 6) and how the user gets around (7.5). A private driver or a local agent in the answer means 6.17 applies. Store them in `trip.opening` in the trip's data.

### 2.2 The rounds after it

| Round | Purpose | Ask about |
|---|---|---|
| 1. Opening | The fixed frame | The eight questions in 2.1 |
| 2. This trip | Priorities this time | Been there before, what to skip or repeat. What is already booked (ask for the confirmations). Any day that must differ from the default day shape. Must-do and must-avoid. Lodging area if not booked. Budget exceptions beyond the stay |
| 3. Profile | What only this profile needs | The questions listed for the profile in profile section 3 |
| 4. Shortlist | React to real options | After research: the best candidates per category, each with its score and one line of why. The user keeps, drops, or marks must |
| 5. Approvals | Before money or code | Each booking (section 8). The design stills (technical section 6) |

### 2.3 When the user sends a list of places

1. Before anything else, check that every place on the list has a working link of its own: the official site or map page, and the reel or video if the user sent one. Name, in one line, each place that has none or whose link does not open, and find the link yourself before moving on.
2. A link the user sent wins over one you found. Keep it in the place's `viral` or `links`.
3. Then verify each place (section 4) as usual. A place from the user's list still enters the plan only after it passes the gate.

## 3. Research

Cover every category the profile asks for, for every day and area of the trip. Typical set: breakfast (in the hotel, or a quality cafe very close to it), lunch options per area, dinner for every night plus a backup, where the night continues, shopping, ticketed experiences, and everything that happens only on these dates (concerts, sports, festivals, markets, exhibitions, parties, seasonal events). Add the logistics: airport transfer, how to move around, local holidays inside the dates, entry rules for the travelers' passports (official source only).

The list is for filtering in the app; the plan is decided. Aim for 2 or 3 verified options per slot and keep the list to about 8 to 12 places per trip day, and about 6 to 8 on a family trip (a family weekend, 12 to 16). A scheduled stop carries one backup, two at most (6.6), never a menu of options. `trip.py pack` warns when the list grows past these sizes.

### 3.1 Hunting viral and trending places

This is an active search, not a side effect. Do it for every trip, in every category.

1. Search short video directly: TikTok, Instagram Reels and location tags, YouTube Shorts. Look at the last 6 months only. Search in English, in the local language and in Hebrew: "<city> viral food", "new opening <city> <month> <year>", "<city> hidden gems", "best new restaurant <city>", "the best <dish> in <country>", and the local equivalents.
2. Find the 3 to 5 leading local food and nightlife creators for the destination and scan their recent posts.
3. Read the signals: several independent creators, posts within the last 90 days, mentions of queues or selling out, opened within the last year, limited-time (pop-up, exhibition, seasonal).
4. Then test the hype against quality, because "great for photos, average food" disqualifies a place: a strong rating with many reviews, a respected guide or critic, and the recent low reviews read for "overrated", "tourist trap", "long wait".
5. Record the best link in the place's `viral` field, and say in `why` what exactly the viral thing is: the dish, the room, the show.
6. If you cannot open the platforms, use web search to find the videos and the articles that embed them, or ask the user for a browser session. Never label a place viral without a link that shows it.
7. **Family trips search for kids too.** When children travel, run the same search for them, with its own words and sources: "<area> עם ילדים", "אטרקציה חדשה לילדים <area>", "מה עושים עם ילדים ב<area>", "<city> with kids", "<city> kids new", and the local equivalents; Israeli parenting creators and the parents' Facebook groups for the area; the official sites of parks, farms and museums for what opened or changed this season. Read the kid signals: the age and height that fit, queues, how long children stay engaged, an indoor option for rain. Every family day has at least one place chosen because children love it now, not only because it is near.
8. **Every place gets a video.** This is the one rule for videos. Prefer an Instagram reel with many likes from a popular creator. When none exists, use the best video you can find, with fewer likes, on Instagram, TikTok or YouTube, from a creator or the place's own account. Never leave `viral` empty because no popular reel exists. Only when no video of the place exists at all, write in `viral_none` what you searched and where, and tell the user which places have none.

### 3.2 Must-order dishes

This is the one rule for dishes. Every place that serves food gets `dishes`: two or three named dishes, taken from a source you read (a review, a press piece, the menu, a video caption). Where no source names a dish, write that and suggest asking for the house dish. Never invent a dish.

### 3.3 Where to look

Starting points. Confirm each one is active for the destination before relying on it.

| For | Sources |
|---|---|
| What is hot now | TikTok and Instagram search, "Secret <City>" accounts, Time Out, The Infatuation, Eater, the city's own magazines and newsletters |
| Quality check | Michelin Guide, The World's 50 Best (restaurants, bars, Discovery), Google Maps ratings and recent reviews |
| Events and tickets | Fever, DICE, Resident Advisor, Songkick, Bandsintown, Ticketmaster, the venue, club or league's own site, the tourism board's agenda |
| Tables and guest lists | The venue's own site or WhatsApp first, Xceed (Europe), local promoters |
| Restaurant bookings | The restaurant's own site first, then TheFork, OpenTable, Resy, SevenRooms, Tock |
| What Israelis love there now | Hebrew searches, Israeli travel creators and Facebook groups for the destination. Useful signal, higher tourist-trap risk |
| Family | Official park, farm and museum sites (calendar, age and height limits, queue passes), Israeli parenting creators and parents' Facebook groups for the area, searches for "עם ילדים", "the best", "the biggest", "record" |

Sources for private interests are listed in the profile, not here.

## 4. Verification gate

Nothing reaches the user, not even in the long list, before it passes all four checks. Record the result in the place's `verified` field: the date you checked and the links that prove it.

1. **Exists and is active.** Official site or official social account with activity in the last 60 days, and a map listing that is not marked closed.
2. **Open at the planned date and hour.** Opening hours for that weekday, then everything that overrides them: public holidays at the destination, seasonal closing, renovation, private events. For an event: a listing for that exact date, with tickets on sale or confirmed entry.
3. **Reachable for these travelers.** Booking channel and how far ahead it opens, deposit, dress code, door policy, age and height limits, group size limits.
4. **Still right.** Nothing in recent posts or reviews says it changed owner, concept, or quality.

Proof order: the venue's own site or ticketing, then its recent official posts, then the map listing, then press. Reviews and old articles are not proof that a place is open.

If a check cannot be completed, the place stays out. When it matters, verify by contacting the venue (with approval, section 8).
Verify again 7 days before departure, the day before, and every morning of the trip for that day (technical section 8).

## 5. Scoring and the shortlist

1. Score every place 0 to 10 on each criterion of the trip. The criteria and their weights come from the profile for this traveler mix (profile section 3) and are stored in `trip.criteria`. The app shows the weighted result as a 0 to 100 fit.
2. Apply the profile's disqualifiers before scoring. A disqualified place is dropped, however popular.
3. Keep every verified place that is worth a visit in the list, also when it is not scheduled. Scheduled places are the best fit per slot; the rest are the alternatives the user filters in the app.
4. Respect the profile's budget rule when choosing what to schedule.
5. **Distance counts.** Travel time is a cost, so weigh it in every choice, from the base or from the previous stop. Between two places of similar fit, the closer one wins clearly: a place 10 minutes away is far more relevant than one 70 minutes away. On a trip with one base and outings from it, an outing is at most about one hour each way. Going farther is only for a truly unique site, one with no near equal in the region. When you schedule one, say in its `why` what makes it worth the drive and give the drive time.

## 6. Building the days

1. Start from the profile's default day shape. A day built around a park, an event or a day trip gets its own shape: say so in the day's summary.
2. Place the anchors first: flights, bookings, tickets, events.
3. Group by geography. One area per half day, stops ordered so the route never doubles back, and the total travel time of the day as short as the plan allows (5.5). Travel is not a stop: write the real mode and minutes from the previous stop in the next stop's `route`, and the minutes as a number in `min`. The app adds them up for the day.
4. No dead time. Every gap longer than about 30 minutes gets a nearby stop from the list. `trip.py pack` warns on gaps above 45 minutes: resolve each warning or explain it.
5. Check every stop against opening hours at the hour it is planned, including midday closures and last entry.
6. Every anchor and every reserved meal has one verified backup, kept in the stop's `options` (two at most). Every outdoor block has an indoor alternative in the list.
7. Arrival and departure days are real days: plan them around the flight, luggage and check-in times.
8. Write for use on the street: a stop note is at most two sentences, concrete (what to order, which entrance, what to bring). What is still uncertain goes into the stop's tag (צריך להזמין, גיבוי) and into `tasks`, not into the note as "subject to confirmation" prose.
9. No long idle blocks. A rest at the hotel is at most about 90 minutes, and an arrival day gets a short check-in, not an afternoon off. Fill the rest of the gap with nearby places from the list, such as a late lunch, a garden, a hammam or a sunset rooftop. Only a day that starts before dawn (a balloon, an early flight) earns a longer break, and even then it is a rest of about 90 minutes followed by a lunch or a short outing.
10. **Driving limit.** On a family trip, driving is at most about 2 hours a day, and about 3 on the first and last day, which include the way there and back. Other trips stay within what the profile says, and always as short as the plan allows (5.5). `trip.py pack` warns above the family limit.
11. **Use the stay to its end.** Plan the last morning around the official check-out time: the room, the pool and the grounds are paid for until then. Hand the room back earlier only when the next stop needs it, and say so in the plan. Arrival day starts at check-in, or with luggage left at reception.
12. **Every meal is real.** Each meal slot is a verified place, the hotel's own restaurant, or a meal ordered to the room with its source. "Bring food from home" appears only when the user asked for it.
13. **The weekly rest day.** Check what closes on the destination's weekly rest day and its eve (Shabbat in Israel from Friday afternoon, Sunday in much of Europe, Friday in some Muslim countries) as well as public holidays, and plan around them.
14. **Balance the kinds of activity.** Spread sights, markets, food and evenings across the days, and do not repeat one kind every day. Wellness (hammam, spa, massage) gets one dedicated session, as a combined treatment, unless the user asks for more. When the user asks for shopping or markets, give them real time: at least two long blocks over the trip, one of them late in the trip, so they can go back to what they saw. `trip.py pack` warns on wellness on more than one day and on fewer than two long shopping or market blocks.
15. **Keep the last full day close.** The last full day stays in or near the city, for markets, last visits and a final evening. Day trips and early pick-ups go early in the trip, on a morning that does not follow a late night out. `trip.py pack` warns when the last full day goes out of town.
16. **Fill the days.** After the rest limits in item 9, each day has a steady run of activities from the late-morning start to the evening plans. When a gap appears, add a verified nearby place: a museum, a palace, a garden or a viewpoint between the planned stops.
17. **Offer help on the ground.** When the opening round asks for a private driver or a local agent, or the destination makes driving or booking hard, find two or three well-reviewed private drivers, concierge or local agencies that can handle transfers and bookings, with their review score, review count and a typical price, and show them in the app's הזמנות tab. Never contact them without the user's yes.

## 7. Lodging and getting around

1. Follow the profile's lodging rules. If the stay is not booked, compare at least 5 options with the real price for the dates, the room type, and walking minutes to the trip's anchors.
2. **The room must-haves come first.** Before a hotel is recommended, check it against the room must-haves from the opening round (2.1), on the hotel's own site, for the room type you priced. This includes every hotel the user sends. A hotel that fails goes to `dropped` with the missing item named; when the user sent it, tell them in one line what it lacks.
3. Spread the options across the user's whole budget range: one near the bottom, one near the top, the rest between, each a different style (hotel, riad or boutique, design, classic, modern). Never cluster them in a narrow band.
4. The hotel's location is part of the plan: the midday rest only works if the hotel is close to where the days happen.
5. Start from the opening round's answer on getting around (2.1), then choose transport per trip type and say it in the plan: walking first in cities, taxis and ride apps for evenings, a rental car only where the trip needs one. Check which ride apps work at the destination.

## 8. Bookings

1. Present each booking for approval on its own: place, date, hour, party size, price or deposit, cancellation terms. Book only what was approved.
2. Book in the browser when you control one signed in as the user. The user enters payment details and one-time codes personally.
3. After booking: save the confirmation into the trip's files (technical section 2.3), set the stop's tag and the place's `book.status`, add a line to `bookings`, publish.
4. **Ask first, confirm only after the plan is approved.** Until the user has approved the whole trip plan, in words, messages to venues and suppliers only ask about availability and terms: price, deposit, cancellation, payment and how to book. Prepare no booking confirmations and no requests to hold a date, and lock nothing in the plan. A yes to one option or one message is not approval of the plan. Once the plan is approved, when a venue or supplier offers a date or says it is available, the first draft reply asks to confirm the booking and asks for the cancellation terms in the same message. Do not send a separate request to hold the date first: it costs a round and the draft goes stale once they answer. Before writing a reply, read their latest message, and rewrite any draft that their answer made stale.
5. What could not be booked becomes a line in `tasks`, with what the user needs to do and by when.
6. Record where each place is booked (official site, booking platform, phone or walk-in only) in `book`, for every place that takes bookings, whether or not it is booked yet.
7. **Anchors are booked a week ahead.** An anchor is a stop the day is built around: a ticketed experience, a reserved meal, a guided activity. Seven days before departure every anchor is booked or confirmed in writing, or the plan switches to its verified backup and says so. Bring the open ones to the user well before that, each with its deadline. `trip.py pack` warns on a stop still tagged צריך להזמין inside the last week.
8. **Check for replies by yourself.** Every session that continues work on a trip starts by searching the user's mail for replies to open inquiries: messages sent to venues and suppliers for this trip that have no booking yet. Search by each supplier's name and address, not only the original thread. Add each reply's cancellation terms, payment terms and how to book to the comparison the user sees (the shortlist in 2.2, or the lodging comparison in 7.1), and tell the user in one line who answered and what changed. Do not wait for the user to say a reply came. Without access to the mail, ask the user once whether replies came.

## 9. During the trip

1. A scheduled check runs every morning (technical section 8): today's and tomorrow's stops are verified again, weather and closures are checked, and changes are published before the day starts.
2. The user gives feedback in chat at any time. Update the plan and publish; the app picks it up the next time it opens with a connection.
3. When a plan breaks mid-day, answer with the nearest verified alternative from the list first, then repair the rest of the day.

## 10. Keeping the profile current

The profile is a living file. Update it whenever the user tells you something lasting about the travelers, in any conversation, not only after a trip.

1. **What counts.** A lasting like or dislike, a new default, a changed fact, a correction to an item marked (initial). The test: will it still be true on the next trip? A choice made for this trip only stays in the trip and does not touch the profile. The one exception is the "last opening round" block (2.1), which is overwritten with every trip's opening answers.
2. **Only what the user said.** Never save your own conclusion as a preference. If you cannot tell whether it is lasting, ask in one line: "לשמור את זה כהעדפה קבועה?"
3. **Where.** Edit the matching rule in the profile in place. Replace a rule that changed instead of adding an exception next to it, and remove "(initial)" from an item the user confirmed or corrected. Trip lessons go to profile section 6 with the date.
4. **How.** The profile is `profile.md` in the private repo `omrixl/trips-profile`. Pull it, edit the file in place, commit as `profile: update` with no detail, push. No code is needed. Never copy the profile into the public `omrixl/trips` repo. Do it in the same session and tell the user in one line what was saved.
5. **If you cannot push to the private repo.** Give the user a short block titled "עדכון לפרופיל" with the exact lines to change, to hand to an agent that can.
6. **After every trip.** Ask what worked and what did not, in one short round, and save the answers the same way. The next trip starts from there.

## 11. Done means

1. A full `trip.py pack` (without `--draft`) passes with no errors, and every warning is resolved or explained to the user.
2. Every scheduled place was verified within 7 days of departure, and every anchor is booked or switched to its backup (8.7).
3. The user approved the plan, each booking, and the design.
4. The app is published, the live link was checked (technical 5.1), it opens offline on the user's phone, and the widget shows the next stop.
5. The user got the link with the Add to Home Screen steps and the handover summary (technical 4.6 and 5.1).
