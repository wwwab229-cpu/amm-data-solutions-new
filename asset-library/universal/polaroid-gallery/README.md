# Universal Polaroid Gallery

A client-independent, reusable photo gallery with a compact image viewer.

## Included

- Responsive Polaroid-style photo cards.
- Four-item preview with an optional expand/collapse control.
- Compact centred image viewer with a soft blurred page overlay.
- Previous/next navigation with wrap-around.
- Close button, backdrop click, Escape, and left/right arrow-key support.
- Focus restoration, basic focus trapping, and page scroll locking.
- Lazy-loaded thumbnails, image error fallback, accessible labels, and reduced-motion support.
- No external libraries, fonts, icons, frameworks, analytics, tracking, or network calls.

## Files

- `gallery.css` — fully namespaced component styles.
- `gallery.js` — gallery and viewer behaviour.
- `example.html` — neutral working example with replaceable demo image paths.

## Quick setup

1. Copy `gallery.css` and `gallery.js` into the target website.
2. Add the gallery markup from `example.html` where the gallery should appear.
3. Replace each `data-src`, `data-full`, `data-caption`, and `alt` value with the site's own image details.
4. Update the image paths to the target website's own assets.
5. Keep the component files in the same relative locations or update the stylesheet/script paths.
6. Test desktop, mobile, keyboard navigation, image loading, and reduced-motion mode.

## Configuration

The root element uses `data-preview-count` to control how many cards are initially visible. Set it to `0` or a number greater than/equal to the image count to show all cards without an expand button.

Each card is a button with:
- `data-src`: thumbnail image path.
- `data-full`: full-size image path (optional; falls back to `data-src`).
- `data-caption`: caption shown in the viewer (optional).
- `aria-label`: accessible action label.
- Nested `img` with a descriptive `alt`.

The script initializes every `.amm-gallery[data-amm-gallery]` root independently, so multiple galleries can exist on one page.

## Independence and privacy

This package contains no client identity, client images, client contact information, client URLs, customer records, or client-specific copy. Replace the neutral demo image paths in the example before production use.

## Compatibility

Vanilla HTML, CSS, and JavaScript. No build step required. Modern browsers with native dialog-independent DOM, CSS Grid, and ES2017 support.
