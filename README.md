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
