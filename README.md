# iSense Curator · intake prototype (UI VII final)

A clickable prototype of the iSense Curator bedside intake for White 6, built from the MGB v3 question set. It's plain HTML, CSS and JavaScript, with no framework and no build step.

## Run it

- **Quickest:** open `index.html` in a browser (double-click it). Everything works from disk.
- **On an iPad or for a group:** serve the folder from any static host, for example `python3 -m http.server 8000` in this folder, then open `http://<your-computer>:8000` on the iPad. In Safari, use **Share › Add to Home Screen** to get a full-screen app icon.
- **Hide the demo controls** (example answers, reset): add `?demo=0` to the address, e.g. `index.html?demo=0`.

It needs no network: the fonts and the animation player are in the folder.

## What's inside

```
index.html            markup: app bar, bed banner, step rail, main area, action bar, overlays
css/styles.css        all styles; theme tokens at the top (light + dark), phone layout at the bottom
js/app.js             questions, state, navigation, live timer, privacy check, summary sheet
js/animations.js      Lottie animations (JSON) and a small mount() helper
vendor/lottie_light.min.js   lottie-web 5.12.2, SVG player (MIT, see vendor/lottie-web-LICENSE.md)
fonts/                EB Garamond and Funnel Sans, woff2 (SIL Open Font License)
```

## Behaviour

- **Any order:** tap any step in the left rail. Back, Next, Skip and Stop intake also work. The rail marks each question answered, skipped or not yet asked.
- **Live timer:** starts at Begin (or the first question you open), runs against the 5:00 target, turns amber at 4:30 and red after 5:00, and stops at Close.
- **Sent to:** each question's side panel shows where every answer goes: Summary, Cart or Avoid list.
- **Privacy check:** Q3's note flags place names and proper names as you type. "Remove it" rewrites them out.
- **Summary:** "Create summary" builds the Get to know me sheet from the answers. "Hand off · wipe bed" clears everything after a confirmation.
- **No storage:** answers live in memory only and clear on reload. Nothing is sent anywhere.

## Animations (Lottie)

There are three, kept small so they don't slow the intake:

| Where | Animation | Length |
|---|---|---|
| "Answered" pill on a question | a check draws in the first time a question gets an answer | 0.5 s |
| Close › Create summary | the sheet builds itself (page, header, lines, check badge) before the summary opens | 1.4 s |
| Wipe bed toast | a check draws in next to "Bed 120A wiped" | 0.5 s |

The animations are Lottie JSON written in `js/animations.js`. You can swap any of them for one exported from After Effects or LottieFiles by replacing the matching object (`check` or `buildSheet`). Their colours come from the theme tokens in CSS, so they follow light and dark mode. With **Reduce motion** on, the animations are skipped and the end state shows straight away.

## Changes from the Claude artifact version

- Split into separate HTML, CSS and JS files, with its own `<head>`, viewport and iPad home-screen tags, plus the base reset the artifact host used to supply.
- Fonts and lottie-web are bundled locally instead of loaded from Google Fonts or a CDN, so it runs offline.
- Added the three Lottie animations above, and a `?demo=0` switch for the demo bar.
- The questions, wording and behaviour are unchanged.
