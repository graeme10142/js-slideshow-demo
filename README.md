# JavaScript Slideshow Demo

A fast, accessible slideshow with autoplay, keyboard navigation, and Cloudinary optimization.

## Quick Start

```bash
open index.html
```

No build tools required.

## Features

| Feature | Description |
|---------|-------------|
| **Autoplay** | Cycles slides automatically, pauses on hover |
| **Keyboard Nav** | Arrow keys to navigate |
| **Dot Indicators** | Click to jump to any slide |
| **Accessibility** | ARIA roles, reduced motion support |
| **Responsive** | Adapts to any screen size |
| **Cloudinary** | Optimized images with `q_auto,f_auto` |

## File Structure

```
js-slideshow-demo/
├── index.html      # Demo page
├── styles.css      # Slideshow styling
├── slideshow.js    # Core logic
└── README.md       # Documentation
```

## Usage

```javascript
const slider = new Slideshow('#hero-slideshow', {
    autoplay: true,
    autoplayDelay: 5000,
    loop: true
});
```

## Cloudinary URLs

The demo uses Cloudinary's demo cloud with these transforms:

```
w_1200,h_675,c_fill,g_auto,q_auto,f_auto
```

| Transform | Purpose |
|-----------|---------|
| `w_1200,h_675` | 16:9 aspect ratio |
| `c_fill` | Cover entire area |
| `g_auto` | Smart crop focus |
| `q_auto` | Automatic quality |
| `f_auto` | Best format (WebP/AVIF) |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `→` | Next slide |
| `←` | Previous slide |
| `Space` | Pause/resume autoplay |

## Accessibility

- `role="region"` on container
- `role="group"` on each slide
- `aria-label` for position ("Slide 1 of 5")
- `aria-hidden` on inactive slides
- Respects `prefers-reduced-motion`

## License

MIT
