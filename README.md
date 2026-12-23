# iSense Curator

An offline intake prototype designed for an iPad in landscape (1194 × 834) or a desktop browser.

## Build

Run either command from the project root with Python 3.8 or newer. All assets are included. No package installation or network access is needed.

- `python3 build.py` creates a standalone file. Open `dist/iSense-Curator.html` in a browser.
- `python3 build_stack.py` creates a multi-file site in `dist/stack/`. Serve that directory with `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/stack` and open http://127.0.0.1:8000/.

Edit the templates, styles and JavaScript in `src/`. SVGs and fonts live in `assets/`, with font licenses in `assets/fonts/`. Generated files in `dist/` are ignored by Git.

## What's in this build
1. **Print and review page, fixed.** The sheet is a true US Letter page (8.5 × 11 in) at real print sizes, and the preview is that page scaled (Fit width, Whole page, 100%). Type shrinks a step at a time if a long intake would spill onto a second page. Print stylesheet included. Q numbering on the review aside now matches the questions.
   - **Mark if important.** Tap any line on the sheet preview to mark it. Marked lines print bold with a "!" and repeat in an **Important** box at the top, with an optional short note (80 characters) printed large.
2. **Optional free text, coded.** One component on every step: field, character count, where it lands on the sheet, and the live PHI check. Q6 gained the same field so every question has one.
3. **Live PHI check, standardized.** Every typed field (name, person line, routine lines, all free text, nurse notes, important note) runs the same on-device check as you type: names, last names, places, addresses, dates, record numbers, phone and email, ages over 89. A flag offers **Remove it** or **It's not PHI**. Until the nurse decides, flagged words are left off the sheet and are not written to storage. The top-bar pill and side-nav dots show any open flags on every screen, and printing waits until they're resolved and the nurse ticks the pre-print check.
4. **All done screen.** Same shell as the rest of the workflow: all steps done, a before-the-first-night checklist, intake times, and a comfort-bag pick list held in memory only (no patient details) until a new intake starts.

## Privacy and MGB Digital review
- No network calls. A Content-Security-Policy in the page blocks all connections; fonts and icons are inlined.
- No camera, microphone, location or photo permissions. No backend.
- The current intake is kept in this browser's localStorage only, so a reload doesn't lose it, and is cleared on **Print and clear**, **Cancel** and **Stop intake**.
- The PHI check is rule-based (patterns plus short word lists in `src/phi.js`). It will miss some things and flag some harmless capitalized words; the nurse decides either way.

## Libraries
None at runtime. Fonts (SIL Open Font License), inlined: EB Garamond 5.x and Funnel Sans via @fontsource. Brand marks and icons are taken from the Figma file.

## Source
`src/` holds `index.html`, `styles.css`, `phi.js` (PHI check), `data.js` (steps, fields and answer-to-sheet rules), `app.js` (screens). `python3 build.py` inlines them into `dist/iSense-Curator.html`.

## Walkthrough
On **Before you start**, tap **Load sample answers** to fill the intake with Sam's answers from the design file (it includes "Dorchester", so the PHI flag shows on Q3).
