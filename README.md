<p align="center">
  <img src="docs/banner.jpg" alt="Lamina: an ocean descent" width="100%">
</p>

<p align="center">
  <a href="https://lamina-lamiakajal.vercel.app"><strong>Live site: lamina-lamiakajal.vercel.app</strong></a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs">
  <img alt="React" src="https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="three.js" src="https://img.shields.io/badge/three.js-R3F-049ef4?style=flat-square&logo=threedotjs&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-optional-47a248?style=flat-square&logo=mongodb&logoColor=white">
  <img alt="CI" src="https://github.com/lamiakajal/lamina/actions/workflows/ci.yml/badge.svg">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-6fe3d4?style=flat-square">
</p>

# Lamina

**An immersive, scroll-driven 3D descent through the ocean's five layers, from the sunlit surface to 11,000 m.**

Scroll and the camera sinks. The light fades, the water calms, the pressure climbs and the animals change at every depth. Move your cursor and the little fish follow it. Click, and you drop food. Turn the sound on and each layer has its own soft melody.

<p align="center">
  <img src="docs/media/descent.gif" alt="A scroll through the dive: surface, kelp, reef, twilight, midnight, the abyss and the trench" width="720">
</p>

> Lamina is a concept project. The brand, the expedition and the programme in it are fictional. The animals, depths and pressures are real, rounded for storytelling.

## Mockups

These pictures are illustrations made from the site's own videos and animal photos by `scripts/make-readme-art.py`. They are not screenshots of the live site, but they show the same design. The certificate is drawn by the site's real code.

<p align="center">
  <img src="docs/mockups/hero-desktop.jpg" alt="Mockup: the home page at the surface, with the headline and the Guided dive button" width="100%">
</p>
<p align="center">
  <img src="docs/mockups/midnight-desktop.jpg" alt="Mockup: the Midnight zone with an anglerfish and a glass card" width="100%">
</p>
<p align="center">
  <img src="docs/mockups/phones.jpg" alt="Mockup: three phones showing the Guided dive, the live sea card with its chart and the dive log, and dive mode in the submarine" width="100%">
</p>
<p align="center">
  <img src="docs/mockups/field-guide-desktop.jpg" alt="Mockup: the field guide with search, layer filters and animal cards" width="100%">
</p>
<p align="center">
  <img src="docs/mockups/certificate.png" alt="The Dive Log certificate, as drawn by the site" width="70%">
</p>

## What is Lamina?

**In plain words:** Lamina is a website you dive through. You scroll, and you sink from the sunny surface to the deepest trench, meeting real sea animals on the way. You can also play with it, but the main thing is the site itself.

**Type:** an interactive, scroll-driven storytelling website and web app (also called an immersive web experience). It teaches ocean science, so it is *edutainment*: education that feels like play.

| | |
| --- | --- |
| **Category** | Interactive storytelling site, educational web app, portfolio showcase |
| **Not** | A shop, a blog or a social network. It is also not only a game: the dive plays itself, and you can take over if you like |
| **Who it is for** | Curious people, students and teachers, and anyone who wants to see what the modern web can do |
| **Works as** | A normal website, and an installable app (PWA) that also opens offline |
| **Built with** | Next.js, React, TypeScript, Tailwind, three.js (React Three Fiber) and MongoDB |

## Contents

- [What is Lamina?](#what-is-lamina)
- [Mockups](#mockups)
- [Highlights](#highlights)
- [The five zones](#the-five-zones)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Media pipeline](#media-pipeline)
- [Performance and accessibility](#performance-and-accessibility)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Credits](#credits)
- [Author](#author)
- [License](#license)

## Highlights

- **Scroll-driven dive.** One continuous 3D scene. Fog, colour, light and particles change smoothly across the five zones.
- **A field guide of 85 animals.** Every species has a Latin name and a short note, grouped by the layer it lives in: great white and thresher sharks, orcas, glass octopus, snailfish, glass sponges, hadal sea lilies. A separate Legends section holds four characters from myth (merfolk, a mermaid, a siren and a sea dragon), clearly marked as not real.
- **Feed the fish.** Fish follow the cursor or your finger. A click drops glowing pellets and nearby fish race to eat them. A counter keeps score.
- **Layered video water.** Eighteen looping clips are cross-faded by depth behind the 3D animals: kelp, a wreck, a reef, rock arches, a glowing cave, volcanic vents and black trench water.
- **Ocean music.** Five calm MP3 loops (one per zone, in `public/audio`) fade into each other as you descend, with small live sounds for clicks and bubbles. It starts after the first interaction and can be muted. The loops are rendered by `scripts/render-music.py`.
- **Live depth HUD.** Depth in metres, pressure in atmospheres and the current zone, written straight to the DOM so scrolling never triggers a React re-render.
- **Custom dive rail.** A slim scroll rail with a bead that tracks depth, a back-to-top button and an auto-dive button that glides to the bottom.
- **Preloader.** A water-rise animation that runs on the compositor, so it stays smooth while the page loads.
- **Seven languages.** English, Bengali, Chinese, Arabic, Urdu, Italian and German. Each has its own address (`/`, `/bn`, `/zh`, `/ar`, `/ur`, `/it`, `/de`), is built in that language, and carries a translated title, description, `hreflang` links and sitemap entry. Arabic and Urdu read right to left.
- **Tap, learn, collect.** Tap an animal in the water for its name and a note. The field guide has search, layer filters and a "seen" mark. A quiz tests what you met, and "Share my dive" draws a picture of your deepest point.
- **Submarine mode.** Climb into a small submarine: the sea goes dark, you steer left and right, and a lamp with a battery lights a pool of water. Photograph an animal in the light to log it in the field guide.
- **Live sea card.** Pick the North Atlantic, the Bay of Bengal, the Mariana Trench or the Coral Triangle and see its real sea surface temperature and wave height right now, with a chart of temperature and pressure by depth that follows your scroll.
- **Dive Log certificate.** Enter a name and download a PNG certificate with your deepest milestone, animals met and badges. It is drawn in the browser; nothing is uploaded.
- **Dive mode.** A 3D diver (man or woman) or the submarine. The diver starts on autopilot and chases animals; steer by hand with keys, buttons, tap or mouse, and sprint with Shift.
- **A page for every animal.** All 85 animals have their own address in all seven languages, tinted like the water of their layer, with a depth bar, previous and next links, a share card drawn for each one and structured data for search engines.
- **Today in the ocean.** A new animal and a new fact every day, and a compare tool on every animal page.
- **Top divers.** An anonymous leaderboard with made-up names: no account, no email.
- **Daily missions.** Three small goals that change every day.
- **Search from anywhere.** Press `/` or Ctrl+K to find an animal by name (in your language, in English or in Latin) or jump to a layer. Fully keyboard and screen-reader friendly.
- **Guided dive.** A narrated descent, with a volume control and a male voice where the device has one.
- **Zone arrivals.** Crossing into a new layer shows its number, name and depth range for a moment, and the light fades with depth.
- **Resilient.** A broken scene, video or page never takes the site down: see [docs/ERRORS.md](docs/ERRORS.md).
- **Installable.** A web manifest, icons, shortcuts and a service worker let it be added to a home screen, with an offline page and an "Install the app" button.
- **Join form.** A short sign-up form backed by MongoDB, with demo mode when no database is configured.
- **Made to be found.** Metadata, Open Graph and Twitter images, JSON-LD, sitemap, robots and a web manifest.
- **Private sign-up list.** `/admin` lists sign-ups with search, behind Google or password sign-in. See [docs/ADMIN.md](docs/ADMIN.md).
- **Real 3D models, when you have them.** Any `.glb` listed in `src/lib/models.json` swims through its zone. See [docs/MODELS.md](docs/MODELS.md).

## The five zones

<p align="center">
  <img src="docs/media/zones.jpg" alt="One frame from each zone: sunlight, twilight, midnight, abyss and hadal" width="100%">
</p>

| Zone | Depth | What changes |
| --- | --- | --- |
| Sunlight (epipelagic) | 0 to 200 m | Warm light, kelp, reef, sand and a wreck. Tuna, turtles, whales. |
| Twilight (mesopelagic) | 200 to 1,000 m | Light fades to blue. Lanternfish, giant squid, rock arches. |
| Midnight (bathypelagic) | 1,000 to 4,000 m | Near black. Bioluminescence and glass-clear jellies. |
| Abyss (abyssopelagic) | 4,000 to 6,000 m | Cold and still. Dumbo octopus, anglerfish, a glowing cave and vents. |
| Hadal (hadopelagic) | 6,000 to 11,000 m | Trench water at over 1,000 atmospheres. Snailfish, sea lilies and glass sponges. |

<p align="center">
  <img src="docs/media/hadal-field-guide.jpg" alt="Sixteen hadal and abyssal species from the field guide" width="720">
</p>

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS v4, design tokens in `globals.css` |
| 3D | three.js, React Three Fiber, custom GLSL injected with `onBeforeCompile` |
| Audio | MP3 loops in `<audio>`, Web Audio for small effects |
| Data | MongoDB with Mongoose (optional) |
| Type | Instrument Serif, Manrope, IBM Plex Mono through `next/font` |
| Media | sharp for images, short H.264 loops for water |
| Hosting | Vercel |

## Architecture

Everything revolves around one idea: **scroll position becomes a depth number**, and every layer reads that number.

```text
 scroll ──► ScrollDriver ──► store.current (0..5, eased)
                                   │
        ┌──────────────┬───────────┼────────────────┬───────────────┐
        ▼              ▼           ▼                ▼               ▼
   VideoLayers     3D scene       Hud          DiveRail          sound
 (cross-fade by   (fog, light,  (depth, zone, (rail bead,     (zone melody,
  depth, plays    animals,      pressure, no   auto-dive)      waves, bubbles)
  only if seen)   followers)    re-render)
```

- **Scroll to depth.** `ScrollDriver` maps the `#zones` block onto 0 to 5 (zone `i` occupies `i` to `i + 1`) and eases it. `store.after` goes from 0 to 1 over the first screen below the zones, which is how the page after the dive keeps its own backdrop. A plain mutable `store` shares the values, so the render loop never waits on React state.
- **Layers.** Back to front: the water colour, `VideoLayers`, the transparent R3F canvas, the page content, the HUD and rail, the cursor layer and the preloader.
- **Video layers.** A table maps each clip to an opacity curve over depth. A clip only plays while it is visible, the first few preload and the rest are fetched one at a time after the page settles. Reduced motion and data saver switch them off.
- **Animals.** `species.ts` describes every school: image, count, size, speed and zone. `SpriteSchool` draws each one as instanced billboards. Swimmers turn around and bend their tail in a small shader, jellies pulse, and stalked animals drift slowly. If an image is missing, a version drawn in code takes over.
- **Cursor game.** `PointerLayer` collects pointer and touch input. `Followers` simulates a school in camera space so it works at any depth, and handles pellets, eating and turning.
- **Sound.** Five MP3 loops play through plain audio elements and crossfade by depth. On top of them `lib/sound.ts` makes live layers with Web Audio: bubbles and waves near the surface, far-off whale song, a deep rumble, metal groans, and an engine hum, pings and shutter in submarine mode. The sound state is a tiny external store consumed with `useSyncExternalStore`.
- **Languages.** A small custom system (`lib/i18n`), no library. The address picks the language, the server renders it, and switching swaps the words and the address without reloading the scene.
- **Fallbacks.** No WebGL, reduced motion or data saver? The content still works and the heavy extras switch off.

## Project structure

```text
src/
  app/                 routes, metadata, icons, sitemap, join API
  components/          page sections, HUD, dive rail, preloader, sound toggle, video layers
    scene/             the 3D scene: environment, fauna, sprites, followers, shaders
  lib/                 zone copy, species table, store, sound, SEO config, helpers
  models/              Mongoose model for sign-ups
scripts/media.mjs      turns generated images and video into site-ready files
public/
  creatures/           cut-out animals (webp, transparent)
  video/               looping water scenes (mp4)
docs/                  banner, README images and the prompt guide for media
.github/               CI workflow, issue and pull request templates
```

## Getting started

Requires Node.js 20 or newer.

```bash
git clone https://github.com/lamiakajal/lamina.git
cd lamina
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Optional. Connection string for saving sign-ups. Without it the form runs in demo mode and stores nothing. |
| `NEXT_PUBLIC_SITE_URL` | Public URL, used for canonical links, the sitemap and social previews. |
| `ADMIN_EMAILS`, `ADMIN_PASSWORD`, `AUTH_SECRET` | Optional. Turn on the private sign-up list at `/admin`. See [docs/ADMIN.md](docs/ADMIN.md). |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Optional. Adds "Continue with Google" to the admin login. |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional. Sends browser and server errors to Sentry with a tiny built-in sender. See [docs/ERRORS.md](docs/ERRORS.md). |
| `CSP_ENFORCE` | Optional. Set to `1` to enforce the full Content-Security-Policy (it is report-only by default). See [docs/CSP.md](docs/CSP.md). |
| `RESEND_API_KEY`, `MAIL_FROM` | Optional. Send a welcome email after sign-up. |

## Media pipeline

The processed animals and loops are committed in `public/`. [docs/ASSET-PROMPTS.md](docs/ASSET-PROMPTS.md) lists the prompts and file names. To add or replace one, put the file in `media-src/creatures/` or `media-src/video/` (the folder is not committed) and run:

```bash
npm run media
```

The script resizes images to WebP, copies the videos and writes `src/lib/media.generated.json`, the manifest the scene reads. Animals need a transparent background first; the script warns when it finds none. A new animal also needs one line in `src/lib/species.ts` (how it swims) and one in `src/lib/zones.ts` (its field-guide card).

## Performance and accessibility

- Fewer particles, fewer animals and a capped pixel ratio on phones and low-power machines.
- Videos only play while visible, and are skipped with the data saver or reduced-motion settings.
- Touch works: dragging moves the school, tapping drops food.
- Text carries a thin outline and glow so it stays readable over any water video.
- Keyboard focus is visible. There is a skip link, the dive rail answers to arrow keys, Page Up/Down, Home and End, and screen readers hear each new ocean layer.
- A Lighthouse check runs on every push (`.github/workflows/quality.yml`).
- Page views are counted with Vercel Web Analytics, and real-world speed is measured with Vercel Speed Insights: no cookies, no personal data.
- The diver, submarine, guided dive and animal card load after the page is up, and the 3D animals start once the browser is idle.
- Errors are caught per feature, so one failure never blanks the page.
- A device without WebGL still gets all of the content.

Heavy 3D on a very old phone can still be slow. Real hardware is the thing to test.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (languages, species pages, search, telemetry, errors, certificate and more) |
| `npm run media` | Process images and video from `media-src/` |

## Deployment

The site is deployed on Vercel. Import the repo, set `NEXT_PUBLIC_SITE_URL` (and `MONGODB_URI` to store sign-ups) and deploy. Every push to `main` redeploys.

## Roadmap

- [x] Scroll-driven 3D descent with five zones
- [x] Cursor and touch game with food
- [x] Preloader, brand mark, responsive layout
- [x] Cut-out animals and layered video water
- [x] Ambient sound that changes with depth
- [x] Field guide of 85 species and four legends
- [x] Seven languages with their own addresses
- [x] Quiz, share picture, submarine mode, live sea data
- [x] Installable app, accessibility pass, sign-up list
- [x] Performance pass on low-end phones
- [ ] Real 3D models for the headline animals
- [x] Per-species pages, search and share cards

## Contributing

Bug reports and suggestions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Credits

- Depth and pressure figures are rounded. For real data see [NOAA Ocean Exploration](https://oceanexplorer.noaa.gov).
- Marine imagery and video loops are AI-generated illustrations of real species and places.
- Live sea data from [Open-Meteo](https://open-meteo.com/) (Copernicus Marine, ECMWF).
- 3D diver (man): [Diver guy...](https://sketchfab.com/3d-models/diver-guy-48a6cb8ec85c4282a972b7024ab796b1) by Vincent Decc, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Textures were made smaller for the web.
- 3D diver (woman): [Diver Aquatekk [Depth]](https://sketchfab.com/3d-models/diver-aquatekk-depth-98fefbd132974f28a44abb758eb1468b) by mark2580, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Textures were made smaller for the web; the model is otherwise unchanged.
- Fonts are open source under the SIL Open Font License.

## Author

Made by [Lamia Kajal](https://lamiakajal.com), full-stack developer.

- Portfolio: [lamiakajal.com](https://lamiakajal.com)
- GitHub: [github.com/lamiakajal](https://github.com/lamiakajal)
- LinkedIn: [linkedin.com/in/lamiakajal](https://www.linkedin.com/in/lamiakajal)
- Behance: [behance.net/lamiakajal](https://www.behance.net/lamiakajal)
- Medium: [medium.com/@lamiakajal](https://medium.com/@lamiakajal)

## License

[MIT](LICENSE) © Lamia Kajal
