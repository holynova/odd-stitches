# Odd Stitches

[中文](README.zh-CN.md) · [Repository](https://github.com/holynova/odd-stitches) · [Gallery](https://odd-stitches.xiaosang.cc/)

A skeleton irons a melting clock. A ghost hangs the moon out to dry. Browse 225 AI-generated illustrations of embroidered patches, each with a visual joke and a line of stitched lettering.

<img src="assets/screenshot.png" alt="Mobile gallery showing holiday filters and Christmas patches" width="320">

<img src="assets/qr.png" alt="Scan to open Odd Stitches" width="144">

## Explore the collection

The holiday collection (#176–225) covers ten holidays with five scenes each. Choose a holiday to browse, shuffle or share its five patches.

Search by number, Chinese title or English caption. The five unframed studies of #001 remain in the repository archive. Swipe or use the arrow keys, tap to zoom, and download the PNG or preview a share card. Save it as a PNG, copy the link or use system sharing on supported devices. The QR code opens the selected patch. The gallery toolbar also offers a four-image card for the collection. Favorites stay in this browser.

## Run locally

Open `site/index.html` directly or run `pnpm run preview` with Python 3 and visit http://127.0.0.1:4329. Use HTTP for share cards. On file URLs the site offers a link instead.

The static site includes 225 full-size PNGs. The grid requests 320 or 544 px WebP previews. A larger WebP replaces the preview after decoding. Only explicit downloads request the PNG. Production uses Umami Cloud.

Run `pnpm install --frozen-lockfile` then `pnpm run build` with Python 3.9+ and cwebp available to check source fingerprints and rebuild missing WebPs. Deploy only `site/`. The bundled Fraunces font includes its [license](site/font-license.txt).
