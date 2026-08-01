# Premier Schools Exhibition — Landing Page

Pixel-faithful build of the [PSE Figma prototype](https://www.figma.com/proto/uZ4DJ3er9xPeKYeb80VdMG/Premier-Schools-Exhibition--PSE--LP--12-06-2025-?node-id=1376-1295&t=74eHMUDVIk1mpqEO-1&scaling=scale-down-width&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=749%3A1439).

## Run

Open `index.html` in a browser, or:

```bash
npx --yes serve .
```

## Spec coverage

- Semantic HTML5 + custom CSS (BEM), no frameworks
- Skip link, ARIA sliders/carousels, keyboard + screen reader support
- Hero: dual-axis (vertical desktop / horizontal mobile), autoplay, swipe, pause on hover/focus + control
- Participating logos: alternating LTR / RTL sling, pause on hover/focus
- Choose the School: 4 cards desktop → mobile swipe + dots
- Exhibition: highlight cards slider (mobile), equal height, optional autoplay
- `prefers-reduced-motion` respected

## QA

Validate HTML/CSS (W3C), axe DevTools, Chrome / Firefox / Safari / Edge + iOS/Android.
