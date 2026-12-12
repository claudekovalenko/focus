# Focus

A very simple app for doing a few things well: the rest of 2026, and 2027.
It is built around keeping the schedule open for deep focus, and saying no to
everything else.

**Live at <https://claudekovalenko.github.io/focus/>** once GitHub Pages is on
(Settings → Pages → Source: **GitHub Actions**).

## Three tabs

- **Focus**: how many days are left in 2026, and **my three things**. Tap the
  circle on any day you gave one real, unhurried time. Under them are the rules
  that keep my time open (for example "Mornings stay open", "Sleep on every new
  yes"), with one tap a day for "I kept my time open today".
- **Say no**: someone asked for my time? Write what they asked, answer three
  questions (Does it move one of my things forward? Can it happen without
  touching my protected time? Would I still say yes if it were tomorrow?), and
  get a clear answer. Copy a kind way to say no. Each no is counted. Good ideas
  that aren't one of the few go in **Not now**: parked, not lost.
- **2027**: a word for the year. **The Lord first**, at the center. Under Him,
  five things at most: marriage, a revival community with leaders, the podcast,
  getting strong, and building financial streams. Then what to keep steady, what
  I'm saying no to in 2027, and January.

## Where the starting draft comes from

These repos, so it begins from what was already written:

- `priorities`: the rest-of-2026 list (God, find a home church, the December
  break for planning) and the January 2027 list.
- `planning`: the 2027 outcomes for marriage ("ready for marriage" checklist),
  health, provision, and church home.
- `vision`, `us-vision`, `the-call`: the revival community, worship nights with
  the Word, and raising up leaders.
- `support-raising`: financial streams and the podcast.

Rewrite anything by tapping it. **Start over** at the bottom brings the draft back.

## Data

Saved in the browser on this device (`focus.v1` in localStorage). Use
**Export backup** now and then. **Import** reads a backup back.

## Install on a phone

Open the live link, then Share → **Add to Home Screen** (iPhone), or accept the
install prompt (Android). It works offline.

## Run locally

No build step:

```sh
python3 -m http.server 8000
```
