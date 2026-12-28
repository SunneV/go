# Eteru short links

Fixed destinations for Eteru VFX videos. Paste the short links into a browser or open the [directory](https://sunnev.github.io/go/).

| URL | Opens | GoatCounter event |
| --- | --- | --- |
| https://sunnev.github.io/go/games | [Eteru Game](https://sunnev.github.io/Eteru-ThreeJS-VFX/?games=1) | `yt-starfield-games` |
| https://sunnev.github.io/go/fly | [Starfield Command](https://sunnev.github.io/Eteru-ThreeJS-VFX/?starfield=1) | `yt-starfield-fly` |
| https://sunnev.github.io/go/shield | [Ion Honeycomb](https://sunnev.github.io/Eteru-ThreeJS-VFX/?fx=5017) | `yt-starfield-shield` |
| https://sunnev.github.io/go/rail | [Rail Needle](https://sunnev.github.io/Eteru-ThreeJS-VFX/?fx=5041) | `yt-starfield-rail` |

GitHub Pages serves the repository root. Each directory has a static link, a timed fallback and an immediate JavaScript redirect. No incoming query or fragment can choose a destination. Edit `routes.js` and run `npm run build` to generate each static page. Verify with `npm test` before publishing.

The video links record separate [GoatCounter events](https://www.goatcounter.com/help/pixel). They measure opens of these URLs, including copied links. They cannot establish who watched the video or played the game. The directory uses direct links to avoid counting its traffic as video opens.

The redirect sends a fixed label and campaign with no cookies, referrer or visitor-supplied parameters. It skips counting on previews, local copies, automated browsers, Do Not Track and Global Privacy Control. Blocking the counter does not block the game.

## Public dashboard

The [link dashboard](https://sunnev.github.io/go/) reads the public count of each event. No API credentials, channel inventory, scheduled posts or analytics exports ship with the dashboard. The Polish and English directory offers search, filters, sorting, one-click copying and direct navigation. Its period selector applies to the total, ranking and each row. Refresh checks for new Social links and reads the selected period again.

An explicit zero for a new event counts as zero. A dash marks an unavailable number. Totals only include available readings. [GoatCounter can cache a reading for up to four hours](https://www.goatcounter.com/help/visitor-counter). Each eligible open records a [session-independent event](https://www.goatcounter.com/help/js), so returning to a short link counts again. Privacy settings, blockers and service filtering can reduce the count.

The Eteru emblem and Starfield illustration come from [Eteru VFX](https://github.com/SunneV/Eteru-ThreeJS-VFX). Nunito and Bree Serif are served locally with their licenses under `vendor/`.

## Creating links in Eteru Social

The local owner panel can add a public Eteru VFX destination or its source repository. It checks for an existing link, shows the exact public fields and requires confirmation. A single commit adds one entry to `routes.js` and the matching static page using `redirect.template`. The catalog is parsed as data. The shared `link-policy.json` lists public VFX controls and reserved paths. The panel checks the published files before offering a new link for copying.

A new link uses the event `go-<slug>`. Only the original YouTube links identify their campaign as YouTube. The public directory has no editing endpoints or account access.
