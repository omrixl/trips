# trips

A travel-planning skill for one family, and the trip apps it produces.
Any capable AI agent (Claude, ChatGPT, Gemini, a coding agent) can run it: the skill is plain Markdown, the app is plain web files.

Give the agent three things: who travels, where, and when. It interviews in short rounds, researches and verifies places, builds a day-by-day plan, and publishes it as an offline iPhone web app with a matching Home Screen widget.

## 1. If you are an agent, start here

1. Read `skill/planning.md` in full. It is the method: interview, research, verification, scoring, day building.
2. Get the family profile (tastes, people, defaults). It is private and kept in plain text in the separate private repo `omrixl/trips-profile`, file `profile.md`. It is never in this public repo.
   1. Read `profile.md` from the private repo with the GitHub access you have (for example clone `https://github.com/omrixl/trips-profile`). No code is needed.
   2. If you cannot reach the private repo, ask the user to paste the profile text. Do not plan without it.
3. Read `skill/technical.md` and `skill/design-brief.md` when you reach the build stage, or when the user asks to change an existing trip.
4. Work within what you can actually do:

| You can | Your part |
|---|---|
| Browse the live web | Interview, research, verify, produce `trip.json` |
| Also run code and push to this repo | Build, encrypt, publish and update the app |
| Also control a browser signed in as the user | Make bookings, after approval for each one |
| None of these | Interview only. Say plainly that you cannot verify places, and hand over |

5. The profile is kept current: when the user tells you a lasting preference, save it as `skill/planning.md` section 10 says.
6. **Report from the repo, not from memory.** Before you report status to the user or write a brief for another agent, read the current version of the files in this repo; another agent may have changed them. When two agents work at the same time, each one gets its own folder: for example one works on the trip in `docs/<slug>/`, the other on the skill.

If you cannot do a stage, finish yours, give the user the files (`trip.json`, open questions) and say which kind of agent should continue.

## 2. Rules that override everything else

1. **Verified or absent.** A place enters the plan only after it passed the verification gate in `skill/planning.md` section 4 for the exact date and hour. Never fill a gap from memory.
2. **Nothing private in plain text.** This repo is public. Trip data and documents exist here only encrypted. The profile is not here at all: it lives in the private repo `omrixl/trips-profile`. Plain copies live in `work/` (git-ignored) or with the user. Codes are never committed.
3. **Ask before acting.** Every booking, payment or message sent in the user's name needs the user's approval for that specific action.
4. **Hebrew, right to left.** Everything the user reads (questions, plan, app) is in Hebrew and follows the text rules in `skill/technical.md` section 4.5.
5. **One design per trip.** Every app keeps the shared interface and gets its own theme from the destination and the occasion (`skill/design-brief.md`), approved by the user as stills before any UI code is written.
6. **Handed over only when ready.** The user gets the app only after a full `trip.py pack` passes, the live link was checked, and the handover summary goes with the link (`skill/technical.md` section 5.1). A draft is never presented as done.

## 3. What is where

```
README.md             this file
skill/planning.md     how to plan a trip (method, public and generic)
skill/technical.md    how the system works: data, encryption, app, publishing, widget, daily check, design
skill/design-brief.md how to design an app: the fixed interface (from the Marrakech app) and a theme from the destination and occasion
template/             copied for every new trip: the engine, the Marrakech interface with a placeholder theme, example data
tools/trip.py         new / unpack / pack
docs/<slug>/          one published app per trip, served by GitHub Pages at https://<owner>.github.io/trips/<slug>/
work/                 plain working copies, never committed
```

## 4. How the owner starts a trip

Paste this to any agent, with the blanks filled:

> קרא את https://github.com/omrixl/trips ופעל לפיו. נוסעים: ___. יעד: ___. תאריכים: ___.

To change a trip that already exists:

> קרא את https://github.com/omrixl/trips. טיול: ___ (הקישור לאפליקציה כולל הקוד: ___). השינוי: ___.
