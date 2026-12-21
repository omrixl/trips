# Design brief

How to design a trip app. Every app has two layers:

1. **The interface** is the same in every trip: the screens, their order, the components and how they behave. It is modeled on the Marrakech app (`docs/marrakech-2027-02/`), which is the reference for a good interface. Part 1 describes it.
2. **The theme** is new for every trip and comes from the destination and the occasion: Arabic lattice and lamplight for Marrakech, a Christmas market night for Vienna in December. Part 2 says how to derive it, and part 3 gives worked examples.

So an agent never designs the interface from scratch, and never ships a theme that could belong to another city. Copy this file to `work/<slug>/brief.md` and fill in part 4. Parts 5 to 7 are the quality bar, the mandatory components and the check before sending. The process around it is in `skill/technical.md` section 6.

## 1. The interface (fixed, from the Marrakech app)

`template/` holds this interface with a neutral placeholder theme, and `trip.py new` copies it into every trip. Keep the structure, the components and the behavior, and replace the theme (colors, fonts, motif, band, mark, icons, frames). The reference for a finished theme is `docs/marrakech-2027-02/`.

### 1.1 Navigation

1. A floating pill bar at the bottom, within thumb reach, with five tabs in this order (right to left): **היום**, **לינה**, **מקומות**, **בחירה**, **הזמנות**. Each tab has an icon and a one-word label. The current tab is marked with the accent.
2. A horizontal swipe moves between days on the Today tab and between tabs elsewhere (technical 4.3.20).
3. The app opens on Today, scrolled to the stop happening now.

### 1.2 Today (היום), top to bottom

| Part | What it shows |
|---|---|
| Hero | About 230 px high. The destination's name in Hebrew, large and heavy, with the name in the local script under it when the local script is not Latin (مراكش). The dates. Chips: a countdown before the trip ("12 ימים לטיסה"), day N of M during it, a local holiday or season, and the status chips (offline, updated). The theme's main motif fills the background |
| Divider band | A thin ornamental band, about 14 px, drawn from the theme's motif. It separates the header from the content on every tab |
| Day strip | One button per day: the date number large, the weekday letter small. The current day is marked. It scrolls sideways |
| Now card | During the trip, on today: the stop happening now, or the next one, large and open, with its photo, the time left or the time to leave, and one big navigate button (technical 4.3.2) |
| Day head | The day's title, its one-line summary and the day's total travel time |
| Sun and weather | One compact line: sunrise, sunset, time left to sunset during the day, and the forecast or the month's average, labeled |
| Day map | Google Maps of the day's stops, with "the whole route" opening the full route. The drawn map is the offline fallback |
| Timeline | One row per stop: the time and end time in a column, a small round photo, a numbered pin, the name, the tags (עכשיו, הבא, מאושר and the rest), the travel line. The row of now is open and highlighted; past rows are dimmed. A tap opens the stop: "איך מגיעים" with a directions link from the previous stop, the note, and the place card |

### 1.3 The place card

The same card everywhere a place opens, in this order: a large photo, `why` in one or two lines, a meta line (kind · area · price · hours), "מנות חובה" with named dishes, "איפה מזמינים", the fit score folded under a summary, a row of links (ניווט first and highlighted, then במפה, להזמנה, לרילז or לסרטון, and the place's own links), and the in or out control (בתוכנית, אולי, לא).

### 1.4 The other tabs

| Tab | What it shows |
|---|---|
| לינה | While the stay is not booked: a sideways carousel of the hotel options, one large framed photo each, a hotel or room toggle on the photo, three stats (price per night, room, bath), facts (area, breakfast, cancellation, rating), a folded facilities list, pros and cons side by side, links, and dots under the carousel. Then what was dropped and why, then the booked stay. It reads `hotels` in the trip data (`note`, `options`, `dropped`), with the fields the Marrakech app uses |
| מקומות | A title with the count, kind filters as chips, and the list sorted by fit: thumbnail, name, which day it is planned or "עוד לא בתוכנית", fit. A tap opens the place card |
| בחירה | All places to decide on together, sorted by the number of Google reviews: photo, name, rating and review count, `why`, dishes, booking, planned day, links (Google Maps, video, booking), and the in or out control. Filters by decision with counts |
| הזמנות | Bookings with their documents, "מה מזמינים ואיפה" for every planned place that takes bookings, the open tasks as checkboxes, and the sources |

### 1.5 Shared rules

1. Every tab except Today opens with a title block: the status chips, a large title, one line under it, then the divider band.
2. Surfaces are quiet: content sits on the ground color or on a slightly lighter translucent panel with a hairline border. The theme lives in the hero, the band, the frames, the icons and the accent, not in every card.
3. One accent color for what matters now: the current stop, the current tab, the navigation link.
4. Type scale: hero title 44 to 48 px, screen title 30 to 34 px, body 16 px, meta 13 px. Spacing on an 8 px grid, 20 px side margins, 44 px touch targets.
5. The lock screen is the hero at full height: the motif, the name in both scripts, the code field and one line saying the full link opens it directly.

## 2. The theme: from the destination and the occasion

### 2.1 Find the theme

Answer four questions in the brief before drawing anything.

1. **The place.** What is the visual culture that belongs only to this destination: architecture, crafts, patterns, materials, signage, script? Look at real photos of the place, not at other travel apps.
2. **The occasion and the season.** Is the trip built around a holiday, a festival or a season that changes how the place looks? Christmas markets, cherry blossom, a summer island, Ramadan nights, carnival, autumn leaves. When there is one, it leads the theme and the place's own culture shapes how it is drawn. Christmas in Vienna is a Viennese Christmas, not a generic one.
3. **The light.** When does the trip happen: nights out, bright beach days, snowy evenings? That sets dark or light ground and the mood of the color.
4. **The signature.** Which piece of the trip's own data becomes the visual: the sun path, the countdown, the day's route, the nights out?

Write the answer as a direction with a name and one sentence ("Mashrabiya at night: light falls through a carved lattice onto dark cedar").

### 2.2 Turn it into the theme

| Element | How to choose it |
|---|---|
| Palette | 5 colors sampled from real photos of the place and the occasion: a ground, a surface one step lighter or darker, the text color, one accent, one secondary. Give hex codes. Check the text contrast on the ground (at least 4.5:1) |
| Typography | Hebrew text face with a clear, modern shape for all body text. A display face with local character for the hero and titles, Hebrew where it can be. A face for the local script when it is not Latin (Arabic, Japanese, Greek). All self-hosted from Fontsource |
| Main motif | One pattern from the place's craft (a lattice, a tile, a roof pattern, a textile, an ornament), drawn as SVG in clean modern lines. It fills the hero and the lock screen |
| Divider band | A simplified strip of the same motif |
| Photo frame | A shape from the local architecture for the large photos (an arch, a gable, a gilded frame, a round window). Small thumbnails stay round or rounded squares |
| Icons | The five tab icons in one line weight, each with a small touch of the motif where it fits |
| Imagery | Real photos of the places, warm or cool in the theme's light. No stock moods and no illustrations of people |
| Occasion details | One or two quiet touches of the occasion in the hero or the chips (a holiday chip, snow, lanterns), never on every screen |
| App icon and widget | The motif and the accent on the ground color, with the destination's initial or a symbol, never a photo |

### 2.3 Rules for the theme

1. Taken from the place, not about it: avoid clichés that a tourist souvenir would use (a camel, a Santa, a flag) and use the craft and architecture locals live with.
2. Modern drawing of an old craft: clean vector lines, real proportions, generous space. Not a texture photo or a heavy skeuomorphic look.
3. The theme never reduces legibility: text stays on calm ground, ornaments stay behind or between content.
4. Different from the last three trips in the design log (technical 6.1): palette, font pairing and motif.

## 3. Worked examples

### 3.1 Marrakech in February (the reference, published)

| Element | Choice |
|---|---|
| Direction | Mashrabiya at night: lamplight falling through a carved cedar lattice |
| Place | Riad lattices (mashrabiya), zellige stars, arches, Kufi lettering |
| Occasion and light | Ramadan evenings and nights out, so a dark ground with warm glow |
| Palette | cedar #140C09, surface #1C100C, cream text #FBF1E4, terracotta glow #E0714C, saffron accent #F5B860 |
| Typography | Heebo for Hebrew text and titles, Reem Kufi for the Arabic name مراكش |
| Motif | A lattice of circles and diamonds, lit from the top by a terracotta and saffron glow, fading down |
| Band | A carved arabesque wave with small saffron dots |
| Photo frame | The horseshoe arch, for the hotel carousel |
| Icons | The places icon is an eight-point khatam star |
| Signature | The sun line with time to sunset |

### 3.2 Vienna at Christmas (example)

| Element | Choice |
|---|---|
| Direction | Christkindlmarkt night: warm stall lights and gold ornament over dark fir and falling snow |
| Place | Stephansdom's patterned tile roof, Secession and Klimt gold ornament, wooden market stalls, coffee house marble |
| Occasion and light | Christmas markets after dark, snow, so a deep dark ground with warm gold light |
| Palette | fir #10241C, surface #183329, ivory text #F7F1E3, gold accent #D4AF5A, mulled-wine red #9B2335 |
| Typography | Assistant or Heebo for Hebrew text, Frank Ruhl Libre for Hebrew titles, a Secession-style Latin display face for "Wien" in the hero |
| Motif | The zigzag diamond pattern of the Stephansdom roof in gold lines, with slow falling snow in the hero |
| Band | A fir garland line with small gold lights |
| Photo frame | A market stall gable (a pointed wooden roof) over the large photos |
| Icons | Thin gold lines; the places icon is a Secession square-and-circle ornament |
| Occasion details | A chip with the days left to Christmas Eve, the market's closing hour on the day line |
| Signature | A string of lights in the hero, one bulb per trip day, lit up to today |

### 3.3 Quick directions for other trips

| Trip | Direction | Palette lead | Motif and frame |
|---|---|---|---|
| A Greek island in summer | Whitewash and Aegean blue under a hard sun, light ground | white #FAF8F3, Aegean #1F5FA8, bougainvillea #C2367A | Meander band, blue dome arch frame, sun path to the sunset |
| Tokyo in cherry blossom | Spring night in Nakameguro: blossom against dark wood and neon | ink #14121A, blossom #F2B8C6, vermilion #D9412B | Asanoha pattern, shoji grid frame, the Japanese name 東京 |
| Lisbon in spring | Azulejo tile and pastel facades in soft daylight | limestone #F4EEE4, azulejo blue #1D4F91, ochre #D9A441 | Azulejo tile hero, calçada wave band, tram window frame |

## 4. This trip (fill in)

| Item | For this trip |
|---|---|
| Direction | A name and one sentence (2.1) |
| Place | The visual culture, with 2 or 3 reference photos you looked at |
| Occasion and light | The holiday or season, and dark or light ground |
| Palette | 5 colors with hex codes and their roles |
| Typography | Hebrew text, display, local script |
| Motif, band, frame, icons | One line each |
| Occasion details | At most two |
| Signature | Which piece of data becomes the visual |
| Not a repeat | The last three rows of the design log, and how this one differs |

## 5. The quality bar: it must not look AI-made

The test: would a good studio designer from that city ship it as a polished modern product? If it could be any city's app with the name swapped, it fails. The user's bar, in his words: it must feel like a top-10 App Store app, not like AI output. "Clean and consistent" does not pass; compare every still against a real top-chart app and name what still reads as generated.

**Avoid** (each of these reads as generated):
1. Purple, blue or teal gradients, glow and blur used as decoration, glassmorphism everywhere.
2. A grid of identical rounded cards with the same shadow, one emoji or line icon per card.
3. Emoji as icons or bullets.
4. The default stack: Inter, Roboto, system UI, or any font used because it was there.
5. Centered everything, a big hero with a vague slogan, filler copy, stock-photo moods.
6. Ornament pasted on top (a random pattern behind a generic layout) instead of built into the hero, band, frames and icons.
7. Equal weight for everything: no clear first thing to read on a screen.

**Do:** follow part 1 for the structure and part 2 for the theme, use real photos of the real places, keep one accent for what matters now, and keep every pixel of text real: the trip's data, in Hebrew, right to left, following technical 4.5.

What earns the top-10 feel, checked in every round:
1. One large real photo leads the screen; imagery is photography, never emoji or icon grids.
2. A clear type hierarchy: one big title, quiet small details. Not everything at the same weight.
3. Restraint: few colors, generous air, no gradient or shadow filling every corner. A generic dark palette with gold accents that any trip could wear is a fail, however polished.
4. Native-feeling motion: smooth transitions between days and tabs, cards that open rather than jump. A still that cannot say how it moves is unfinished.
5. One signature element drawn from this trip itself (its route, its light, its craft), built into the layout, not pasted on.

## 6. Mandatory components, in the first round

Every one of these appears in the first set of stills, with real data. A round that misses one is not sent. They match technical 4.3.

| # | Component | On which still |
|---|---|---|
| 1 | Lock screen with the code field | Lock |
| 2 | Today: the now card, now and next marked, countdown before the trip | Today |
| 3 | Day plan by hours with areas, travel inside each stop's row, the day's travel total | Today |
| 4 | "איך מגיעים" per stop: mode, minutes, directions link from the previous stop | Today |
| 5 | Day map with "the whole route" | Today |
| 6 | Sunrise, sunset and weather in one compact line | Today |
| 7 | Swipe between days (show the day strip) | Today |
| 8 | A photo for every place, in every list | Today, Places, Choice, Bookings |
| 9 | Navigation and map-page links per place | Place card |
| 10 | Reel or video link per place, next to the map link | Place card |
| 11 | "מנות חובה" with named dishes, for every place that serves food | Place card |
| 12 | Where to book, with a link | Place card, Bookings |
| 13 | In or out of the plan, one tap | Places, Choice |
| 14 | Places list with kind filters, sorted by fit, scheduled ones marked | Places |
| 15 | Hotel options carousel, when the stay is not booked | Hotel |
| 16 | Bookings with documents, stays, open tasks | Bookings |
| 17 | Offline ("בלי אינטרנט, הכול שמור") and "עודכן" states | Any screen |
| 18 | One display currency, no rates shown | Place card, Bookings |
| 19 | No travelers' names or personal labels in the text | All |
| 20 | The widget's look | Widget |

## 7. Before sending a round

1. Check every component in part 6 is visible. List any that is missing and fix it first.
2. Check the structure against part 1: same tabs, same order of parts on Today, same place card.
3. Check the theme against part 2: could this be any other city's app? If so, push the motif, frame and palette further toward the place.
4. Score each still 1 to 5 on layout and spacing, color, typography, components, detail. Fix anything below 4, and remove anything from the avoid list in part 5.
5. Send the stills with two or three lines on the direction. Ask for approval or for changes, with options to tap.
