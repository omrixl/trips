# How the system works

Read this before building, publishing or changing a trip app.

## 1. The system in one view

| Thing | Where it lives | Notes |
|---|---|---|
| The skill (knowledge base) | `README.md`, `skill/*.md` in this repo | Plain Markdown, readable by any agent |
| The family profile | `profile.md` in the private repo `omrixl/trips-profile` | Plain text, private. Never copied into this public repo |
| A trip's plan and private files | `docs/<slug>/data.enc` | One encrypted file: `trip.json` + photos + booking documents. It is the single source of truth for the trip |
| A trip's app | `docs/<slug>/` | Plain HTML, CSS and JavaScript. No framework, no build step, no server |
| Hosting | GitHub Pages, branch `main`, folder `/docs` | App address: `https://<owner>.github.io/trips/<slug>/#k=<code>` |
| Working copies | `work/<slug>/` | Git-ignored. Plain data exists only here while you work |
| The widget | The user's Claude app | Built per trip from a prompt you write (section 7) |

To change anything in a trip: unpack `data.enc` with the trip code, edit, pack, commit, push. There is no other copy to keep in sync.

## 2. Trip data

`template/trip.example.json` is the schema by example. Copy its shape exactly.

### 2.1 Fields

| Key | Content |
|---|---|
| `trip` | `title`, `place` (short destination name for the hero), `local` (the name in the local script, when it is not Latin), `season` (a holiday or season chip, optional), `dates` (display text), `profile` (`solo`, `couple`, `family`, `group`), `tz` (IANA zone of the destination), `from`, `to` (ISO dates), `center` ([lat, lon], for weather), `criteria` (scoring label → weight), `opening` (the opening round's answers, planning section 2.1: `who`, `nights`, `reason`, `lodging`, `room`, `budget`, `pace`) |
| `stays[]` | `name`, `dates`, `checkin`, `checkout` (HH:MM, from the official site), `address`, `coords`, `url`, `note`, `photo` |
| `days[]` | `date` (ISO), `short` (weekday letter), `title`, `summary`, `stops[]` |
| `days[].stops[]` | `t` and `end` (HH:MM, 24h), `place` (id in `places`) or `title` for a stop with no place, `tag`, `route` (mode and minutes from the previous stop, as text), `min` (those minutes as a number), `note`, `options` (ids of the stop's backups in `places`, two at most) |
| `places{id}` | `name` (original script), `kind`, `area`, `address`, `coords`, `why` (one sentence: why for these travelers), `price`, `hours`, `kids`, `photo`, `viral` (video link), `viral_none` (only when no video exists: what was searched), `dishes` (2 or 3 named dishes, for every place that serves food), `google` (`rating`, `count`, `url`), `skip` (why it was left out, shown in the choice tab), `score` (label → 0..10), `book` (`status`, `url`), `links` ([label, url] pairs), `verified` (`on` ISO date, `src` list of proof links), `maps` (exact map query, only when name + address is ambiguous) |
| `bookings[]` | `what`, `when`, `ref`, `doc` (file path inside the pack) |
| `tasks[]` | `id`, `text`: what the user still has to close, with its deadline. A task is removed in the same update that closes it |
| `hotels` | Only while the stay is not booked: `note`, `options[]` (one per hotel, the fields the Marrakech app reads), `dropped[]` |
| `sources[]` | [label, url] pairs for transport and dates |

`places` holds the whole verified list, scheduled or not. A stop points to a place by id. Times after midnight belong to the day the evening started on (a 01:00 club stop is listed under the previous day).

### 2.2 Vocabulary

Shown to the user as is, so keep it consistent.
`kind`: מסעדה, קפה, בר, מועדון, קניות, אטרקציה, מופע, ספורט, ספא, אירוע.
`tag` and `book.status`: מאושר, צריך להזמין, כרטיסים, רשימת אורחים, גמיש, גיבוי.

### 2.3 Files in the pack

Put files next to `trip.json` in `work/<slug>/` and refer to them by relative path.
1. `photos/…`: every place and stay has one real photo of the place itself, at most 1600 px wide and about 300 KB. A place without a photo is not finished. Pack photos by default: they work offline from the first open and no other site can block them. A place's `photo` may instead be an `https` address, which the app saves on first open, but some sites refuse to be shown elsewhere, so check it renders in the live app. Use only photos you may use, and keep the credit in `links`.
2. `docs/…`: flight tickets, hotel and restaurant confirmations, entry tickets. Save them as PNG or JPG images (one per page). A PDF may fail to open offline inside a Home Screen app.

### 2.4 What `pack` enforces

`pack` has two modes. A **draft** (`--draft`) is for work in progress: it saves the plan and lets the ready checks pass as warnings. A **full** pack is the only one that may be handed to the user (5.1).

| Kind | Checks |
|---|---|
| Errors, both modes | A stop without a valid time. A stop or an option pointing to an unknown place. Any place without `verified.on` and `verified.src`. A scheduled place without `coords` |
| Ready errors, full pack only | A place without `photo`. A place without a link of its own (`links` or `book.url`). A place without `viral`, unless `viral_none` says what was searched. A place that serves food without `dishes`. An `app.js` or `style.css` that still carries the starter marker (section 6) |
| Warnings | Idle gaps above 45 minutes. A travel-only stop ("נסיעה…") instead of a `route`. More than two `options` on a stop. A family day above the driving limit (planning 6.10). A stop still tagged צריך להזמין in the last week. Wellness on more than one day, fewer than two long shopping or market blocks, or none in the second half of the trip, and a last full day that goes out of town (planning 6.14, 6.15). Verification older than 7 days before departure. An unscheduled place without `coords` |

Before every pack, run a contradiction check by hand and resolve or flag each hit to the user: stop times against booking times (check-in, check-out, workshop slots), a stop or place marked booked against the open tasks list, check-out against the morning's stops (planning 6.11), and any stop whose food, tickets or transport source is unnamed.

## 3. Privacy and codes

1. The repo and the site are public. Only encrypted files, the app code and this skill are committed. Before every commit, check that nothing from `work/` and no code is staged.
2. Encryption: AES-256-GCM, key derived from the code with PBKDF2-SHA256 (250,000 rounds). The same format in `tools/trip.py` and `template/core.js`.
3. Every trip has its own code, created by `trip.py new`. Give it to the user at once, so it is not lost; the app itself is handed over only as 5.1 says. It is stored nowhere in the repo. The user shares the link with the people traveling on that trip, and with no one else.
4. The profile lives only in the private repo `omrixl/trips-profile` and needs no code. Never copy it into this repo, and never put profile content in a trip's files beyond what the plan itself shows.
5. Slugs, folder names and commit messages are public: destination and month only (`lisbon-2027-03`). No names, no trip character.

## 4. The app

### 4.1 Files in `docs/<slug>/`

| File | Role | Per trip |
|---|---|---|
| `core.js` | Engine: unlock, decrypt, offline, trip clock, helpers. No UI | Do not edit. A fix goes into `template/core.js` and is copied to trips |
| `sw.js` | Offline cache. Its first line is rewritten by `pack` | Do not edit by hand |
| `app.js`, `style.css` | The whole UI and look | Copied from `template/`, which is the Marrakech interface with a placeholder theme. The theme is replaced for every trip (section 6) |
| `index.html`, `manifest.webmanifest`, `icons/`, `fonts/` | Shell, name, colors, icon set, self-hosted fonts | Adjusted for every trip |
| `data.enc` | The plan | Written by `pack` |

### 4.2 Engine contract

`app.js` defines `window.UI = { lock(msg, submit), start(), refresh() }`. The engine calls `lock` when a code is needed, `start` after the plan is loaded (also when the user returns after 10 minutes: jump to now), `refresh` when only the display should update.

| `T.` | Gives |
|---|---|
| `data` | The trip JSON |
| `live()` | `{ date, min, phase, day, cur, next }`: destination clock, `before` / `during` / `after`, today's day, index of the stop happening now and of the next one (-1 when none). The trip day ends at 05:00 |
| `h(text)` | Escaped HTML with every Latin or numeric run isolated left to right. Use it for all data text |
| `blob(path)` | Address of a packed file or remote photo |
| `goUrl(place)`, `mapUrl(place)` | Google Maps directions from the phone's position, and the place page |
| `score(place)` | 0 to 100 fit from `score` and `trip.criteria` |
| `plot(points)` | Positions in 0..100 for the offline route map |
| `weather(date)` | `{ min, max, rain }` or null |
| `store`, `updated`, `esc`, `safeUrl`, `toMin` | Per-app storage, "a newer plan was loaded" flag, helpers |

### 4.3 What every trip app must do

1. Lock screen that accepts the code; with the code in the link it opens directly.
2. Open on today, scrolled to the stop happening now, with now and next marked. Before the trip: the first day and a countdown. After: the last day. The current stop is one large open "now" card at the top: what now, when to leave, one big navigate button; the rest stays folded. Show time sense: time left in this stop, drive time, leave-by time.
3. Daily plan by hours and areas, with travel between stops inside each stop's row (never as stops of their own) and the day's total travel time in the day's header.
4. Route map of the day (4.4) and, for every place, one tap to navigation and one to its map page.
5. The long list of places with filters by kind, sorted by fit, showing which are scheduled. The active filter chip is visibly highlighted.
6. Bookings with their documents, the stays, and the open tasks.
7. Visible state: offline ("everything is saved"), and "updated" when a newer plan arrived.
8. Phone first: 390 px wide, safe-area padding, touch targets of 44 px, one-hand reach for navigation.
9. The place's photo (2.3) in every tab where the place appears: today's stops, the day plan, the places list, the choice list, bookings and stays.
10. The place's video (`viral`, planning 3.1.8) next to its map link, labeled לרילז or לסרטון. "אין סרטון" shows only for a place with `viral_none`.
11. Getting there: every stop after the first says how to get to it from the previous stop (mode and minutes) with a one-tap directions link from that stop, not only from the phone's position.
12. A working map at the top of each day: the day's stops on real map tiles when online, with one tap to open the whole day's route in Google Maps. The schematic map is only the offline fallback. Every scheduled place needs coordinates.
13. Where to book: every place that takes bookings or tickets shows where (official site or booking platform) with a link, in the place card and in the bookings tab.
14. Weather, not astronomy: one compact line per day for sunrise and sunset, and that day's weather. Far from the date show the climate average and label it as an average; once the date is in forecast range, show the forecast.
15. Decide in place: wherever a place appears in a list (places, choice), it can be marked in or out of the plan, in one tap.
16. One display currency for the whole app, taken from the profile. Convert every price into it, refresh the conversion when the plan is republished, and never show the rate or the source currency.
17. Local religion and customs are context, not the travellers' practice. Never assume the travellers observe a local fast, holiday or rite, or frame their meals or days around it. A holiday such as Ramadan matters only for opening hours, alcohol, nightlife and crowds.
18. Professional voice: no names of the travellers, no "X asked for", no personal event labels (birthdays, anniversaries) in the app's text. The app describes places and plans, not the people.
19. Every place that serves food shows its `dishes` (planning 3.2) as a "מנות חובה" line.
20. Swipe navigation: a horizontal swipe moves between days on the day screen and between tabs elsewhere, in the reading direction of the app's language (in RTL a swipe to the right goes forward). Swipes that start on a carousel, map or filter row stay with that element.
21. The לינה tab: the booked stay with its photo, check-in and check-out; while the stay is not booked, the hotel options carousel (design-brief 1.4).
22. Notes on every page: each day and each tab has a notes box saved on the device, and one button shares all notes as a single text (the share sheet, or a copy when sharing is unavailable), labeled by page, so the user can send them back for the plan.

### 4.4 Offline

1. After one open with a connection, everything works with none: app files, plan, packed photos and documents (service worker, list generated by `pack`).
2. The address keeps the code (`#k=`), and "Add to Home Screen" saves the address as it is. Do not add `start_url` to the manifest.
3. The route map is drawn by the app from coordinates, so it needs no connection. Real map tiles are not stored: OpenStreetMap's tile policy forbids saving its tiles for offline use. For street-level navigation offline, add a task for the user to download the destination's offline area in the Google Maps app before the trip.
4. Weather shows the last saved forecast.

### 4.5 Text rules (Hebrew)

1. All user-facing text in Hebrew. Place, street and brand names stay in their original script.
2. Never attach a Hebrew prefix letter to a Latin word. Write "במסעדת Bestial", "ובאזור Chamberí", not "ב־Bestial".
3. No em dashes. No comma before "ו" or "או" in a list.
4. Hours as 24h HH:MM, ranges with an en dash and no spaces (21:00–23:15). Prices with the local currency sign.
5. Test the screen: mixed Hebrew and Latin lines, times, prices and addresses must read in the right order. If one does not, the text skipped `T.h()`.
6. Check every badge, tag and label next to text for a missing space or a run-together word ("מנרההוזמן"). Labels sit in their own element with spacing, never glued to the text before them.
7. Mixed lines put the Hebrew frame first and the Latin name as a whole unit inside it; never split a Latin name across a line break or around punctuation.

### 4.6 Handing the app to the user

Every message that gives the user the app (a new trip, a new design, a link someone asked for again) comes after the checks in 5.1 and carries the full link with the code and the Add to Home Screen steps, together. Never send one without the other. Use this text, with the link filled in:

```
האפליקציה של הטיול: https://<owner>.github.io/trips/<slug>/#k=<code>
להוספה למסך הבית באייפון: לפתוח את הקישור ב-Safari, ללחוץ על כפתור השיתוף, לבחור "הוספה למסך הבית" ואז "הוסף".
אחרי פתיחה אחת עם אינטרנט היא עובדת גם בלי חיבור.
```

A republish of an existing trip needs no new link: the app on the Home Screen picks up the update by itself. Say so in one line instead.

## 5. Commands

```
python3 tools/trip.py new <slug>                                    # docs/<slug>/ from template/, prints the trip code and link
mkdir -p work/<slug>                                                # write trip.json, photos/, docs/ here
python3 tools/trip.py pack work/<slug> <code> docs/<slug>/data.enc [--draft]  # check, encrypt, refresh sw.js, print the summary
python3 tools/trip.py unpack docs/<slug>/data.enc <code> work/<slug># to change an existing trip
git add docs/<slug> && git commit -m "<slug>: update" && git push   # publish; usually live within a few minutes
```

Needs Python 3 with `cryptography`. Test before pushing: `python3 -m http.server --directory docs`, open `http://localhost:8000/<slug>/#k=<code>&at=2027-03-05T21:30` (the `at` part sets the clock), at phone width, then again with the network off.

### 5.1 Before handing the app to the user

Every time the user gets the app, a new trip or a new version that changes what they see, these come first, in order:

1. A full `pack` passes (no `--draft`), and every warning is resolved or explained.
2. The live public link is checked, not only the local build: it serves the new version, the code in the link unlocks it, the lock screen shows without the code, and Today, the place card, places with filters, choice and bookings all render at phone width, online and then offline. A successful push is not proof the public link updated.
3. The user gets one message with the link and the Add to Home Screen steps (4.6), and under it the summary that `pack` printed, plus one line each for what was checked live and whether the design was approved. Report only what was actually checked.

One-time repo setup by the owner: create the public repo, then Settings → Pages → Deploy from branch `main`, folder `/docs`.

## 6. Design

Every trip keeps the shared interface and gets its own theme. `template/` holds the Marrakech interface with a neutral placeholder theme and a marker comment in `app.js` and `style.css`; a full `pack` refuses to hand over while the marker is there.

The bar is a top-10 App Store app that does not look AI-made. It is spelled out in `skill/design-brief.md` part 5, and every still is judged against it before it goes to the user.

Claude: load the `frontend-design` and `cook` skills when they are available and follow them; this section is the summary for agents without them. A worked example of the loop is in the `cook/` folder of github.com/omrixl/milim.

1. **Brief.** Read `skill/design-brief.md` in full. The interface is fixed and comes from the Marrakech app (its part 1); the theme is new and comes from the destination and the occasion (its parts 2 and 3). Copy it to `work/<slug>/brief.md` and fill in its part 4. Its parts 5 to 7 (the quality bar, the mandatory components, the check before sending) apply as written.
2. **Not a repeat.** Read the design log (6.1). Do not reuse a palette, a font pairing or a motif from the last three trips. The interface layout is shared on purpose and is not a repeat.
3. **Shots.** Static mockups at 390×844 with the trip's real data: lock screen, today, a place card, מקומות, בחירה, לינה, הזמנות, plus the widget's look. The first round already shows every item of 4.3 where the brief's part 6 puts it.
4. **Critique rounds.** Before each round goes out, run the brief's part 7: every component present, the structure and theme checked, every still scored, nothing from the avoid list left. Fix the weakest and render again. Stop at the time or cost cap agreed with the user.
5. **Gate.** Send the stills to the user. Write UI code only after approval.
6. **Build.** `trip.py new` already copied the interface from `template/`. Replace the placeholder theme with the approved one (motif, band, mark, colors, frames, fonts) and delete the two marker comments. Keep every feature in 4.3, leave `core.js` and `sw.js` alone. Fonts must cover Hebrew and be self-hosted in `fonts/` (for example from the Fontsource npm packages). Update `theme-color`, the manifest name and colors, and the icon set (180, 192, 512 px).
7. **Verify.** Screenshot the real app with real data at phone width, online and offline, and compare with the approved stills.

### 6.1 Design log

One line per published trip: enough for the next agent to avoid a repeat. Nothing about the trip's content.

| Slug | Direction | Palette | Fonts | Layout signature |
|---|---|---|---|---|
| madrid (in the milim repo) | Wine-dark evening | #2a0c16, gold #f2c14e, cream | Rubik | Photo hero, vertical timeline, bottom day tabs |
| marrakech-2027-02 | Mashrabiya at night | cedar #140C09, terracotta glow #E0714C, saffron #F5B860, cream | Heebo, Reem Kufi for Arabic | Lattice-lit hero, sun-path card, arch photo carousel, floating pill nav |

## 7. The widget

The Home Screen widget shows the next activity and its hour. It is made with Claude's widget feature in the Claude mobile app (beta as of December 2026; check the current requirements and limits before promising anything). A widget belongs to one Claude account and cannot be shared, so each traveler who wants it makes their own.

1. Do not make the widget depend on reading `data.enc`: assume it cannot decrypt. Put the schedule inside the widget instead, so it needs no connection and uses no AI requests.
2. Write `work/<slug>/widget.md`: a ready prompt that contains (a) the stops as lines of date, start, end, title, area, (b) the destination time zone, (c) the logic: before the trip show a countdown in days; during it show the stop happening now if there is one and the next stop with its hour, computed from the device clock; after the day's last stop show tomorrow's first; the day ends at 05:00, (d) the look: the trip's palette, font feel and signature element from the approved design.
3. If you are Claude in the mobile app, build the widget from that prompt. Otherwise give the prompt to the user to paste into a new typed chat in the Claude app.
4. When the plan changes, write the prompt again and tell the user to ask for the update in the chat where the widget was made.

## 8. The daily check

Create scheduled runs with whatever scheduler your platform has: one 7 days before departure, one the day before, and one every morning of the trip at 07:30 destination time. Each run is a fresh session, so the prompt must stand alone:

```
Daily check for trip <slug>. Read https://github.com/omrixl/trips (README.md, then skill/technical.md section 8).
Trip code: <code>. The family profile is profile.md in the private repo omrixl/trips-profile.
1. Unpack the trip. Verify again every stop of today and tomorrow (skill/planning.md section 4):
   open at the planned hour, bookings still standing, weather, strikes, closures, road or transit disruptions.
2. Look for something new worth adding today near the route: an opening, an event, a viral place.
3. If the plan must change, change it by the planning rules, pack, commit, push. If not, change nothing.
4. Tell the user in Hebrew, in at most three lines: what changed, what to know today, what needs approval.
Never book, cancel or pay in this run.
```

On the first two runs verify every scheduled place of the whole trip. An agent that cannot push reports the needed changes to the user instead. Delete the scheduled runs when the trip ends.

## 9. When the skill itself changes

1. Lessons about the travelers go into the profile (planning section 10). Lessons about the method go into `planning.md`. Fixes to the engine and improvements to the shared interface go into `template/` and `tools/`; a trip already published gets them only when the user asks.
2. A rule a machine can check belongs in `trip.py pack` as well as in the text, so a weak build cannot be handed over by mistake.
3. Keep it short. Replace a rule that proved wrong instead of adding an exception next to it, and keep each rule in one place: other files point to it. After every change to the skill, and before you report it, search `README.md` and every file in `skill/` for the rule you changed, and remove or point any second copy to the one place.
4. Do not edit a trip's `core.js` or `sw.js` in place.
5. **A fix to one trip may belong to every trip.** When you fix something in one trip (its plan, data, app or process), ask whether the same fix holds for every trip. If it does, propose it as a change to the skill, as a pull request the user approves before it is merged.
