# Love in Bloom

Love in Bloom is a static romantic gift with a Canvas heart tree, a live relationship clock, a typed letter, and a CSS 3D gallery. HTML and JavaScript modules run directly in the browser. GSAP, the fonts, and six original watercolor illustrations are bundled locally.

## Preview locally

Open a terminal in this folder and run one of these static servers.

```sh
npx --yes serve . --listen 4173
```

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Open [http://localhost:4173](http://localhost:4173). Use the local URL so the browser can load the JavaScript modules.

## Personalize the gift

Edit [js/config.js](js/config.js), then refresh the preview.

| Setting | What to change |
| --- | --- |
| `senderName`, `recipientName` | Names shown on the gift and the letter. |
| `relationshipStart` | An ISO date and time with a UTC offset, such as `2024-06-15T19:30:00+07:00`. |
| `loveLetter` | Keep the surrounding backticks and use blank lines for new paragraphs. |
| `gallery` | Add your photos to `assets/images/`, then enter six to ten `{ src, alt }` entries in your preferred order. Paths are relative to `index.html`. |
| `music` | Add your own or licensed audio to `assets/music/`, set `src` to its relative path, and set `volume` between 0 and 1. |
| `theme` | Set the background, text, accent, heart button, bark, and blossom colors. |
| `animation` | Set the tree sequence duration in seconds, the typing rate, and the time for one gallery rotation. The default tree sequence takes ten seconds. |

Once a track is configured, the music button plays or pauses it and the speaker button fades it in or out. Set `playOnOpen` to `true` to start music when the recipient opens the gift. Leave `src` empty for a silent gift.

Open the gallery with **Letter**. It rotates automatically and pauses over the images on desktop. Use the arrows, left and right keys while focus is in the gallery, or swipe the cards on touch screens. Escape closes the letter. The browser’s reduced-motion preference shows the fully grown tree and complete letter immediately and lets the recipient advance the gallery manually.

## Deploy

### GitHub Pages

1. Push the contents of this folder to the root of a GitHub repository, including `.nojekyll`.
2. In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then choose your branch and **/(root)**.
3. Save and open the site link shown by GitHub. [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### Vercel

1. Import the GitHub repository as a Vercel project. If this folder sits inside a larger repository, choose `romantic-gift` as the project’s **Root Directory**.
2. Choose **Other** for **Framework Preset**. Leave the build command empty and serve the project root as the output directory.
3. Deploy and open the URL Vercel assigns. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build)

The deployment serves the configured names, message, and gallery as part of the site files. Choose what you’re comfortable sharing with anyone who has the URL.

## Asset credits

The gallery art was generated for this project. Fraunces and DM Sans are distributed under the SIL Open Font License, included with the fonts. The bundled GSAP release is documented in [vendor/GSAP-README.md](vendor/GSAP-README.md).
