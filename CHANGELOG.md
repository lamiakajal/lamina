# Changelog

All notable changes to this project are listed here.

## Unreleased

### Added (leaderboard)
- A "Top divers" board under the dive log: animals met, deepest point and best quiz score. Nobody types a name: each browser gets a made-up one such as "Brave Narwhal 482", so no personal details and no rude words. Only that name and three numbers are sent. The numbers are reported by the browser, so the board is for fun. Scores only go up, there is a limit of 8 saves per IP per hour, and the board holds at most 5000 rows. It needs `MONGODB_URI`; without it the section says the board is not switched on. Details in `docs/LEADERBOARD.md`.

### Added (fast facts)
- Animal pages show a "Fast facts" box for 23 animals where the figure is well known: the longest length and the IUCN Red List category, with a link to the live list. Animals without an entry show nothing. Check `src/lib/factSheet.ts` against iucnredlist.org now and then, because categories change.

### Added (missions and a browser test)
- Daily missions: three small goals that change every day (meet some new animals, reach a depth, meet a new animal in one layer). Progress bars sit under "Today in the ocean", and a pop-up appears when one is done. They are counted from the visitor's own day and kept in this browser only (`lamina-missions`).
- A browser test (`tests-e2e/smoke.mjs`, run by `.github/workflows/e2e.yml`): opens the real site, checks the languages, an animal page and a 404, the search, sitemap and manifest, and that a phone does not scroll sideways. It is allowed to fail at first; remove `continue-on-error` once it has been green for a while.

### Added (admin numbers)
- `/admin` shows sign-up numbers above the list: all time, last 30 and 7 days, a 14-day bar chart and who joins (by role). Worked out from the existing sign-ups, so nothing new is collected or stored.

### Added (daily and compare)
- "Today in the ocean": on the home page, one animal and one fact that change every day (the same for everyone, counted in UTC). A button shows another fact. Six facts, translated into all seven languages.
- Each animal page can compare that animal with any other: layer, depth range, how many metres deeper one lives, and each one's note.

### Docs
- README starts with a plain-words "What is Lamina?" section: what it is, its type and category, who it is for.
- Search has a "Surprise me" row that opens a random animal.
- README lists the new features (animal pages, search, guided dive, zone arrivals), the new environment variables and `npm test`; `.env.example` lists the Sentry and CSP settings.

### Added (search, share cards, install)
- Search anywhere: press `/` or Ctrl+K (Cmd+K) to find an animal by its name in the current language, its English name or its Latin name (accents ignored), or jump straight to a layer. Arrow keys, Enter and Esc work, and it is announced to screen readers. The footer has a link for touch screens.
- Every animal page now has its own share card (name, Latin name, layer and depth range, in that layer's water colours) for WhatsApp, Facebook, LinkedIn and X.
- "Install the app" button in the footer, shown only when the browser allows it. The installed icon also gets shortcuts to the field guide and the quiz.
- Animal pages: breadcrumb structured data (Lamina, layer, animal) for search engines.

### Changed (speed and touch)
- The diver, submarine, guided dive and animal card load their code after the page is up, which means less script to run at the start.
- Touch screens: taps respond at once (no 300 ms wait, no grey flash) and the footer links are taller targets.

### Changed (from the first PageSpeed report: desktop 78, mobile 84, accessibility 97, SEO 92)
- "Read more" links in the field guide now also carry the animal's name (hidden, for screen readers and search engines), which Lighthouse listed as 85 links without descriptive text.
- Links inside paragraphs are underlined, so they do not rely on colour alone.
- Browser source maps are published, so Lighthouse stops flagging them and Sentry stack traces are readable.
- Images got width and height (no layout shift). The 3D animals start once the page has loaded and the browser is idle, so text and buttons work first (less blocking time). Phones preload two video loops instead of four.

### Changed
- The opening water-rise now takes 1.9 seconds instead of 2.8 (it still waits if the page is not ready). Lighthouse counts that dark screen as an empty page, so this helps the Speed Index.
- The four heaviest background videos (surface, sunbeams, reef, sand floor) were re-encoded: about 2.1 MB less to download, with no visible difference.

### Added
- Animal pages: links to the previous and next animal (so a visitor can keep going), and structured data (schema.org Article about the animal) for search engines.
- A friendly, translated "page not found" page in the site's look.
- Zone arrival: crossing into a new layer shows its number, name and depth range in the middle of the screen for a moment.
- Sentry without the SDK: set `NEXT_PUBLIC_SENTRY_DSN` and browser and server errors are sent to Sentry by a tiny built-in sender (`src/lib/sentry.ts`, `src/instrumentation.ts`). Nothing happens without it. The Content-Security-Policy allows that one host.
- Content-Security-Policy: `object-src 'none'` and `base-uri 'self'` are now enforced on every page. Setting `CSP_ENFORCE=1` on Vercel enforces the whole policy; otherwise it stays report-only. See `docs/CSP.md`.
- Animal page photo is loaded with high priority (it is the largest thing on the page).
- Animal pages: each layer has its own water colour, slow marine snow, and a depth bar (surface to 11,000 m) with the animal's range lit up. All drawn on the server, no extra script.
- Quiz result: a medal for four or more right, and a dot for each question that pops in (aqua for right, rose for wrong).
- New README banner, made from the site's own video frames and animal photos, and a Mockups section (home page, Midnight zone, field guide, phones, certificate). `scripts/make-readme-art.py` redraws them. The old `docs/banner.svg` is no longer used.
- Page transitions: going between the home page and an animal's page now fades smoothly in browsers that support cross-page view transitions (Chrome and Edge); others load the page as before. Motion is off when reduced motion is asked for.
- Small touches: buttons give a little under the finger, headings break into balanced lines.
- Live sea card: pick the North Atlantic, the Bay of Bengal, the Mariana Trench or the Coral Triangle (remembered in this browser). Each shows its own live surface temperature and wave height and a fact about that sea. `/api/ocean?place=` only accepts those four ids.
- A small chart of temperature and pressure by depth, using the live surface value, with a marker that follows how far down the visitor has scrolled.
- Dive Log certificate: a name field and a button draw a certificate (deepest milestone, animals met, badges, date) and save it as a PNG. It is drawn in the browser and nothing is uploaded; the name is only kept in this browser. Works in all seven languages, right-to-left included.
- Depth grading: slanting shafts of sunlight that fade out by about 800 m, and a vignette that closes in towards the bottom. Only two opacity values change; the sunlight is left out in Light mode.
- The diver now starts on autopilot, like a game playing itself: it looks for animals and swims to them. Steering by hand (keys, arrow buttons, tapping or holding the water) takes over, and the Auto button or C hands it back.
- The Guided dive voice looks for a man's voice first (by name, since devices do not say) and lowers the pitch of any other voice, so the narrator is a man on phones and computers alike. The Guided dive button is now solid aqua so it stands out from the water.
- Error handling: a broken 3D scene, video, diver or tour no longer takes the page down (`Safe`); a broken page shows a friendly, translated error page with retry (`error.tsx`), with a last safety net for the layout (`global-error.tsx`). All errors go through `src/lib/report.ts`, which is ready for Sentry or any log endpoint. See `docs/ERRORS.md`.
- The dive-mode button and the Guided dive button now glow and pulse to invite a click. The dive-mode button also shows a short label after a few seconds until it has been used once (remembered in the browser).
- Real-looking research submarine picture, made smaller for the web. `scripts/key-green.py` turns a picture on a green background into a see-through one.
- The dive menu now has Submarine, Diver man 3D and Diver woman 3D. The 3D divers face the viewer when still and turn three-quarters when swimming; their legs kick, knees bend and arms swing (worked out by code, since the man's model has no animation of its own).
- Game-like diver: press and hold the mouse on the water and the diver follows it; a tap sends it there; A/D/W/S or the arrow buttons steer; Shift or the lightning button sprints (uses air faster). The target button (or C) makes the diver chase animals one after another and count each as met. During the Guided dive the diver does this by itself.
- Guided dive: a volume slider for the reading voice, remembered in this browser. A change is heard from the start of the current story.
- Diver mode: the submarine button now opens a small menu with Submarine, Diver (man) and Diver (woman). The diver is a person in a wetsuit with a tank, mask and fins who swims sideways and up and down (A/D or the side arrows, W/S, or the on-screen buttons) with a torch in the dark water. Below 100 m the diver puts on a hard pressure suit. A tank gauge replaces the battery: it runs down, and when empty the diver drifts and breathes again slowly. Tap an animal or press E (or the magnifier) to open its card. New badge "Real diver". Stylised drawing for now; the pure rules are in `src/lib/diver.ts`.
- Welcome email: new sign-ups get a short thank-you in the language they used on the site, sent through Resend. Only the first sign-up per address sends one, so re-submitting never repeats it. Needs `RESEND_API_KEY` and `MAIL_FROM`; without them nothing is sent and the form works as before.
- Performance setting: a small lightning button next to the language button chooses Automatic, Light (fewer animals and particles, small videos) or Full. Phones that can handle it can now ask for Full. If the page runs slowly for several seconds the site offers Light once. The choice is kept in this browser and applies at once, no reload.
- Vercel Speed Insights: real loading speed, layout shifts and tap delay measured on visitors' own devices, with no cookies or personal data. Turn it on under the project's Speed Insights tab on Vercel.
- Link previews in every language: sharing the site on WhatsApp, Facebook, X or Telegram shows a picture with the credit line and tagline in the page's own language (Bengali, Chinese, Arabic and Urdu included). The pictures are in `public/og`; `scripts/make-og.py` redraws them.
- Guided dive: a button in the hero glides the page down layer by layer, stops at each for a few seconds with its title and tagline, and can read the story aloud when the device has a voice in the chosen language (never a voice of another language). Pause, skip to the next layer, switch the voice off or stop at any time. Touching the page, scrolling or pressing a key also ends it.
- Dive log: twelve badges for reaching new depths, meeting animals and legends, a perfect quiz, and using the submarine and its camera. A small card pops up when one is earned, and a new section after the quiz shows them all, earned or still locked. Kept in this browser only, in all seven languages.
- A Content-Security-Policy in report-only mode (it only lists what it would block, and blocks nothing). `docs/CSP.md` explains how to check it and turn it on.
- The sound starts quieter, and a small button on the right edge opens a volume slider. The level is remembered. (On iPhones the system volume buttons still do the work for the music.)
- A page for every real animal in the field guide, in all seven languages (about 600 pages): its picture, name, Latin name, layer, depth and note, links to the other animals of that layer, and its own title, description, link preview, `hreflang` links and sitemap entries. Field guide cards link to them with "Read more". English is at `/species/<name>`, the others at `/<code>/species/<name>`.
- 39 automatic tests (`npm test`, also run on every push): the sign-up form rules, that every language has every word and every `{slot}`, that every animal and zone story is translated, that every picture, video and music file the site names really exists, and the titles, descriptions and sitemap of all seven languages.
- Safe default security headers on every page (the site may be framed by lamiakajal.com only, the admin pages never; see `docs/EMBED.md`), and Dependabot for weekly update pull requests.
- Sound layers over the music, made live: bubbles and a wash of waves near the surface, far-off whale song in the dim water, a deep pressure rumble that grows below 2,000 m, and metal groans in the abyss. In submarine mode there is an engine hum, a soft sonar ping now and then, and a camera shutter. The volumes are in one small table at the bottom of `src/lib/sound.ts`.
- Real 3D models: any `.glb` file listed in `src/lib/models.json` swims through its zone, with its own animation if it has one. The list is empty for now, so nothing changes until a model is added. A missing or broken file draws nothing and never breaks the scene. See `docs/MODELS.md`.
- A live card in the Sunlight zone with the real sea surface temperature and wave height in the North Atlantic right now, next to the fact that the deep stays near 2 °C. Data from Open-Meteo's marine model (Copernicus Marine, ECMWF), fetched by the site's own `/api/ocean` and kept for 30 minutes. If it cannot be reached the card hides.
- Private sign-up list at `/admin`: a table of everyone who joined, newest first, with search. Sign in with Google or with an email and password; only the emails in `ADMIN_EMAILS` get in. Hidden from search engines and never cached by the service worker. Setup is in `docs/ADMIN.md`.
- Installable app (PWA): the site can be added to a phone's home screen or a computer's app list. It has its own icons, opens full screen, keeps its built files for fast return visits and shows an offline page when a page was never saved. Videos and the sign-up form always use the network.
- Submarine mode (a button on the right edge, off by default): the sea turns dark and you steer a small yellow submarine left and right with the arrow keys, A and D, or on-screen buttons. A lamp lights a pool of water and drains a battery that recharges while the lamp is off. The camera button (or C) photographs the animal in the light, names it and marks it seen in the field guide. Pressure and photo count are shown. Works in every language.
- A second GitHub Action (`Quality`) builds the site, opens `/`, `/bn` and `/ar` in a real browser and scores them with Lighthouse. Accessibility and SEO below the set score fail the check; speed and best practices only warn. The full report is kept for a week.
- Page-view counts with Vercel Web Analytics: no cookies and no personal data. Turn it on under the project's Analytics tab on Vercel.
- Accessibility pass: a "skip to the story" link, the side scroll bar works from the keyboard (arrows, Page Up/Down, Home, End), screen readers hear each new ocean layer, the language menu is a list of real links with arrow-key support and returns focus when closed, the quiz moves focus to "Next" after an answer, and a few faint labels are brighter.
- Every language has its own address: `/` is English, then `/bn`, `/zh`, `/ar`, `/ur`, `/it` and `/de`. Each page is built in its own language, with a translated title and description for search results and link previews, `hreflang` links between the versions, and a sitemap that lists all seven. Changing language in the app updates the address too.
- Quiz: five questions about the animals and their layers, in every language. Only the best score is kept, in the browser.
- Phones and weaker devices play small copies of the background videos (about 2 MB instead of 14 MB). `scripts/make-mobile-videos.sh` makes them.
- The sign-up form's error messages follow the chosen language.
- Seven languages: English, Bengali, Chinese, Arabic, Urdu, Italian and German. A globe button next to the logo switches the whole interface, remembers the choice, and follows the browser language on a first visit. Arabic and Urdu read right to left. The five zone stories are translated too; animal cards are being translated zone by zone, all zones and the legends are translated.
- Small fish are shy: they slide away from the cursor or a finger and drift back when it leaves.
- "Share my dive" button at the bottom: draws a picture with the deepest point reached and the animals met, then shares or saves it.
- Field guide: search, filter by layer, hide seen, and a "Seen" mark per animal. Tapping an animal in the water marks it seen. Stored in the browser only.
- Tap an animal in the water to see its name, zone and a short note.
- Depth milestones: a short caption appears as you pass real landmarks (40 m scuba limit, Titanic, Challenger Deep).

### Changed
- Sound is easier to hear at low settings: it starts at 40 percent and the volume curve is gentler, so 30 to 40 percent on the slider is clearly audible. Visitors can still raise or lower it, and their choice is remembered.
- The outside source link now points to the author's website.
- Music is now five MP3 loops played through `<audio>` instead of a live synth, so it keeps playing on phones and desktops.
- Mermaid, merfolk, siren and sea dragon appear in every zone, several of each.
- Creature textures capped at 800 px and only mounted near the current zone.
- Water video loops fade out once covered, so at most three play at once; hidden tabs pause them.
- Scroll handler no longer measures layout on every event.
- Glass panels drop the backdrop blur.
- Audio uses a playback latency hint and lighter reverb on small devices.

## [Unreleased]

### Added
- Eleven sunlight animals (six sharks, orca, sea lion, octopus, river dolphin, leafy sea dragon), a megamouth shark, a glass octopus and a sixgill shark.
- A Legends section with merfolk, a mermaid, a siren and a sea dragon, each marked as not real.
- Twelve more hadal species, with fewer repeats of each animal.
- Sun rays, sandy floor and open-water video scenes.
- Black trench water for the hadal zone and the end of the page.
- README images, a descent GIF and repository documents.

### Removed
- The trench canyon video.

## [0.1.0]

### Added
- Scroll-driven 3D descent through five ocean zones.
- Cursor-following fish and click-to-feed game.
- Field guide, depth HUD, dive rail with auto-dive and preloader.
- Layered video water and cut-out animal photographs.
- Procedural ambient sound with a melody for every zone.
- Join form with optional MongoDB storage.
- SEO metadata, social images, sitemap and manifest.
