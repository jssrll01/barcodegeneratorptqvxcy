# Barcoder

Barcoder is a barcode and QR code generator and scanner that runs fully offline in the browser. It is an installable PWA with no accounts, no backend and no tracking. All data stays in local storage on the device.

## Features

- Generate QR Code, Code 128, Code 39, EAN-13, EAN-8, UPC-A, UPC-E, ITF-14, Codabar, Data Matrix and PDF417 with live preview, check digits and per-format validation
- QR templates for URL, Wi-Fi, contact card, SMS, email and phone
- Style controls: colors, bar width, height, margin, quiet zone, text, font, error correction, export scale
- Export PNG, SVG, JPEG, copy to clipboard, Web Share, print single codes and label sheets
- Batch generation from lists, CSV files or numbered series, with ZIP export
- Camera scanner with torch, zoom, camera switching, tap to focus, scan from image, continuous or single mode
- History, favorites, collections, tags, notes, bulk actions with undo, CSV and JSON export
- Backup and restore, storage meter, light, dark and system themes, six palettes, text size, density, reduced motion

## Scripts

- `npm run dev` starts the dev server on the local network
- `npm run build` creates the production build in `dist`
- `npm run preview` serves the production build
- `npm run icons` regenerates the app icons with the Python script in `scripts`

## Run and build

Requires Node 22 or newer.

    npm install
    npm run dev
    npm run build

Camera access needs HTTPS or localhost.

## Deploy to Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION` set to `22`
- `public/_redirects` provides the single page app fallback and `public/_headers` sets caching and the manifest content type
# barcodegeneratorptqvxcy
