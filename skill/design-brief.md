# Design brief

The ready brief for every trip app. Copy this file to `work/<slug>/brief.md` and fill in part 1 only. Parts 2 to 4 are fixed: they hold the quality bar and the components the user should never have to ask for again. The process around it is in `skill/technical.md` section 6.

## 1. This trip (fill in)

| Item | For this trip |
|---|---|
| Feeling | Destination, season, who travels, the trip's character, in two sentences |
| Local craft | The real material culture of the place that the design borrows from (tiles, lattice, signage, textiles, print, architecture), with 2 or 3 reference images you looked at |
| Direction | A name and one sentence |
| Palette | 4 to 6 colors with hex codes, taken from the references, not from a generic theme |
| Typography | A display face with local character and a Hebrew text face, both self-hosted |
| Signature element | One place where the trip's own data becomes the visual: the day's route, the sun path, the countdown, the night |
| Not a repeat | The last three rows of the design log (technical 6.1), and how this one differs |

## 2. The quality bar: it must not look AI-made

The test: would a good studio designer from that city ship it as a polished modern product? If it could be any city's app with the name swapped, it fails.

**Avoid** (each of these reads as generated):
1. Purple, blue or teal gradients, glow and blur used as decoration, glassmorphism cards.
2. A grid of identical rounded cards with the same shadow, one emoji or line icon per card.
3. Emoji as icons or bullets.
4. The default stack: Inter, Roboto, system UI, or any font used because it was there.
5. Centered everything, a big hero with a vague slogan, filler copy, stock-photo moods.
6. Ornament pasted on top (a random pattern behind a generic layout) instead of built into the structure.
7. Equal weight for everything: no clear first thing to read on a screen.

**Do:**
1. Build the layout from the place: frames, dividers, rhythm and texture come from the local craft in part 1, drawn cleanly and modern.
2. Real photos of the real places, large, cropped with intent.
3. A strict type scale with real contrast between levels, tight Hebrew line lengths, numbers set to align.
4. One accent color used sparingly for what matters now (the current stop, the next action).
5. Polish at the level of a top consumer app: consistent spacing on an 8 px grid, 44 px touch targets, a floating navigation within thumb reach, smooth state changes.
6. Every pixel of text real: the trip's real data, Hebrew, right to left, following technical 4.5.

## 3. Mandatory components, in the first round

Every one of these appears in the first set of stills, with real data. A round that misses one is not sent. They match technical 4.3.

| # | Component | On which still |
|---|---|---|
| 1 | Lock screen with the code field | Lock |
| 2 | Today: now and next marked, countdown before the trip | Today |
| 3 | Day plan by hours with areas | Today |
| 4 | "Getting there" line per stop: mode, minutes, directions link from the previous stop | Today |
| 5 | Day map on real tiles with "open the whole route" | Today |
| 6 | Sunrise, sunset and weather in one compact line | Today |
| 7 | Swipe between days (show the day strip and the swipe cue) | Today |
| 8 | A photo for every place, in every list | Today, Places, Choice, Bookings |
| 9 | Navigation and map-page links per place | Place card |
| 10 | Reel or video link per place, next to the map link | Place card |
| 11 | "Must order" line with named dishes, for every place that serves food | Place card |
| 12 | Where to book, with a link | Place card, Bookings |
| 13 | In or out of the plan, one tap | Places, Choice |
| 14 | Places list with kind filters, sorted by fit, scheduled ones marked | Places |
| 15 | Bookings with documents, stays, open tasks | Bookings |
| 16 | Offline ("everything is saved") and "updated" states | Any screen |
| 17 | One display currency, no rates shown | Place card, Bookings |
| 18 | No travelers' names or personal labels in the text | All |
| 19 | The widget's look | Widget |

## 4. Before sending a round

1. Check every component in part 3 is visible. List any that is missing and fix it first.
2. Score each still 1 to 5 on layout and spacing, color, typography, components, detail. Fix anything below 4.
3. Check part 2: name any item from the avoid list you can still see, and remove it.
4. Send the stills with two or three lines on the direction. Ask for approval or for changes, with options to tap.
