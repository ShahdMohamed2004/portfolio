# Delivery outcomes

- [x] Preserve the existing dark-wine editorial identity, brand colors, elegant serif typography, background treatment, and overall landing-page concept.
- [x] Provide a responsive hero headline with balanced line breaks and fluid `clamp()` typography.
- [x] Provide two fully clickable experience cards linking to the desktop and mobile portfolio paths.
- [x] Stack the cards vertically on mobile and display them side by side at 900px and wider.
- [x] Use a responsive container with a maximum desktop width of 1200px, global `border-box`, safe-area insets, and viewport-height-aware spacing.
- [x] Refine card height, padding, icon sizing, spacing, alignment, hover/focus states, and click targets.
- [x] Verify the page at 360×800, 390×844, 430×932, 768×1024, 1366×768, and 1920×1080.

Validation evidence: responsive screenshots captured on all six requested viewports; browser console measured `document.scrollWidth === clientWidth` at the desktop preview; HTTP checks returned 200 for `/`, `/styles.css`, and `/manus-routes.json`.
