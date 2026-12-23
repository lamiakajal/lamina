# Changelog

All notable changes to this project are listed here.

## Unreleased

### Added
- The dive-mode button and the Guided dive button now glow and pulse to invite a click. The dive-mode button also shows a short label after a few seconds until it has been used once (remembered in the browser).
- Picture diver and submarine: a real-looking photo of a man in diving gear (a wave runs along the body while it swims, and the head tips with the direction) and a real-looking research submarine, both made smaller for the web. `scripts/key-green.py` turns a picture on a green background into a see-through one.
- The dive menu now has Submarine, Diver (photo), Diver man 3D and Diver woman 3D. The 3D divers face the viewer when still and turn three-quarters when swimming; their legs kick, knees bend and arms swing (worked out by code, since the man's model has no animation of its own).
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
