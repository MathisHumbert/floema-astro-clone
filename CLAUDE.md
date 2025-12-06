# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands use `pnpm` as the package manager:

- `pnpm install` - Install dependencies
- `pnpm dev` - Start dev server at `localhost:3000`
- `pnpm build` - Build production site to `./dist/`
- `pnpm preview` - Preview production build locally
- `pnpm astro ...` - Run Astro CLI commands

## Architecture Overview

This is a performance-focused Astro boilerplate that combines static site generation with rich client-side interactions using vanilla JavaScript and Web Components (not React/Vue/Svelte).

### Core Technologies

- **Astro 5** - Static site generator with file-based routing
- **Swup** - SPA-like page transitions without full page reloads
- **Lenis** - Smooth scrolling library
- **GSAP** - Used selectively for complex animations (parallax, menu)
- **Tailwind CSS 4** - With extensive custom utilities for grid system
- **Web Components** - Native Custom Elements API for interactive components

## Key Architectural Patterns

### 1. Web Components Pattern

Interactive components use **native Web Components**, not frameworks. This ensures proper lifecycle management across Swup page transitions.

**Pattern structure:**
```javascript
class AstroSlider extends HTMLElement {
  connectedCallback() {
    // Initialize when element mounts
    this.slider = new Core(this.querySelector("[data-slider]"), options);
    events.on("update", this.onUpdate);
  }

  disconnectedCallback() {
    // Critical: Clean up to prevent memory leaks
    this.slider?.destroy();
    events.off("update", this.onUpdate);
  }
}
customElements.define("astro-slider", AstroSlider);
```

**Components:** `<astro-slider>`, `<astro-navigation>`, `<astro-menu>`

Always implement proper cleanup in `disconnectedCallback()` to prevent memory leaks during page transitions.

### 2. Event-Driven Architecture

Global event bus ([src/scripts/utils/events.js](src/scripts/utils/events.js)) enables decoupled communication:

**Key events:**
- `loaded` - Preloader completes
- `resize` - Window resize with responsive data
- `update` / `start-update` / `end-update` - Animation frame loop
- `lenis` - Scroll position updates
- `menu:open` / `menu:close` - Menu state changes

All classes use `auto-bind` package to preserve `this` context across event handlers.

### 3. Swup Page Transitions

[src/scripts/classes/Transition.js](src/scripts/classes/Transition.js) manages the page transition lifecycle:

**Lifecycle hooks:**
1. `animation:out:start` - Stops Lenis, removes `is-ready` class, waits 500ms
2. `content:replace` - Scrolls to top, calls `animationManager.reset()`
3. `animation:in:start` - Loads new page images, adds `is-ready` class back

**Important:** Navigation and Menu components exist OUTSIDE the `#swup` container so they persist across transitions.

### 4. Animation System

**Dual approach for optimal performance:**

#### CSS-Based Animations (Primary)
Used for scroll-triggered animations via IntersectionObserver:

- `[data-animation="text"]` - Text line reveals (uses GSAP SplitText, CSS transitions)
- `[data-animation="appear"]` - Fade-in opacity
- `[data-animation="line"]` - Scale-X line animations

**Implementation:** JavaScript adds/removes `.is-animated` class, CSS handles the actual animation. Defined in [src/styles/global.css](src/styles/global.css).

**Animation classes** in [src/scripts/animations/](src/scripts/animations/) extend base `Animation` class with IntersectionObserver pattern.

**Data attributes:**
- `data-animation="type"` - Animation type
- `data-delay="0.1"` - Delay in seconds
- `data-threshold="0"` - IntersectionObserver threshold
- `data-once="false"` - Repeat on scroll out
- `data-target=".parent"` - Observe different element

#### GSAP-Based Animations
Only used for complex effects:
- `[data-animation="parallax"]` - ScrollTrigger with `scrub: true`
- Menu transitions (clip-path animations)

[src/scripts/classes/AnimationManager.js](src/scripts/classes/AnimationManager.js) orchestrates all animations and provides `reset()` method called on Swup transitions.

### 5. Smooth Scrolling with Lenis

[src/scripts/classes/Scroll.js](src/scripts/classes/Scroll.js) integrates Lenis with environment-based configuration:

**Development:** Native browser scrolling (faster iteration)
**Production:** Custom scroll container with Lenis

**GSAP Integration:** ScrollTrigger proxied through Lenis in [src/scripts/classes/Gsap.js](src/scripts/classes/Gsap.js) to work with virtual scroll.

**Dual instances:** Main instance for page scrolling, separate instance for menu overlay.

### 6. Manual RAF Loop

[src/scripts/classes/WindowEvents.js](src/scripts/classes/WindowEvents.js) runs a single `requestAnimationFrame` loop that emits events for all components to sync to the same frame.

## File Organization

```
src/
├── components/        # Astro components (hero, slider, navigation, menu, etc.)
├── layouts/          # Page layout templates (layout.astro)
├── pages/            # File-based routing (index.astro, about.astro)
├── scripts/          # Client-side JavaScript
│   ├── animations/   # Animation classes extending Animation base
│   ├── classes/      # Core system classes (App, Transition, Scroll, etc.)
│   └── utils/        # Helper functions (events, config, scroll)
├── styles/           # CSS architecture
│   └── tailwind/     # Custom Tailwind utilities (grid, typography)
├── images/           # Image assets (processed by Astro)
└── icons/            # SVG icons (used via astro-icon)
```

**Key files:**
- [src/scripts/index.js](src/scripts/index.js) - Application bootstrap
- [src/layouts/layout.astro](src/layouts/layout.astro) - Page structure template with scroll containers
- [src/styles/global.css](src/styles/global.css) - Animation CSS and base styles
- [src/styles/root.css](src/styles/root.css) - CSS variables and font definitions

## Custom Grid System

Responsive grid system with custom Tailwind utilities ([src/styles/tailwind/grid.css](src/styles/tailwind/grid.css)):

**Configuration:**
- Mobile: 6 columns
- Desktop (768px+): 12 columns

**CSS Variables** ([src/styles/root.css](src/styles/root.css)):
- `--grid-count` - Changes to 12 on desktop
- `--grid-gutter` - Space between columns
- `--grid-margin` - Outer margins

**Custom utilities:**
- `w-col-1` through `w-col-12` - Column-based widths
- `w-col-1-gap` through `w-col-12-gap` - Includes one gutter
- `ml-col-6-gap`, `mr-col-2`, etc. - Column-based margins
- `p-grid`, `px-grid`, `py-grid` - Grid margin padding

**Dev tool:** Press `Ctrl+G` to toggle visual grid overlay ([src/scripts/classes/Grid.js](src/scripts/classes/Grid.js))

## Fluid Typography

Viewport-based font sizing in [src/styles/global.css](src/styles/global.css):

```css
html {
  font-size: calc(100vw / var(--sizes-mobile) * 10);
}
```

1rem scales fluidly with viewport width, maintaining design proportions across screen sizes.

## Image Handling

Images are imported as modules and processed by Astro:

```javascript
import HowlImage from "../images/howl011.jpg";

<Image
  src={HowlImage}
  alt="description"
  sizes="50vw"
  loading="eager"
/>
```

Astro automatically generates multiple sizes, WebP/AVIF versions, and handles lazy loading.

**Custom Image component:** [src/components/image.astro](src/components/image.astro) with optional `parallax` prop for GSAP parallax effects.

## TypeScript Path Aliases

Configured in `tsconfig.json`:
- `@styles/*` → `./src/styles/*`
- `@components/*` → `./src/components/*`
- `@scripts/*` → `./src/scripts/*`

## Environment-Based Behavior

[src/scripts/utils/config.js](src/scripts/utils/config.js) exports `isDev` flag that controls:
- Scroll behavior (native vs Lenis)
- Grid overlay availability
- Initial preload behavior

## Adding New Features

**New animated component:**
1. Add `data-animation="type"` to HTML element
2. Create animation class in [src/scripts/animations/](src/scripts/animations/) extending `Animation`
3. Register in `AnimationManager.create()` method
4. Define CSS transitions in [src/styles/global.css](src/styles/global.css)

**New interactive component:**
1. Create Astro component with `<script>` tag
2. Define Web Component class
3. Implement `connectedCallback()` for initialization
4. Implement `disconnectedCallback()` for cleanup
5. Use event bus for communication with other systems

**New page:**
1. Create `.astro` file in [src/pages/](src/pages/)
2. Wrap content in `<Layout>` component from [src/layouts/layout.astro](src/layouts/layout.astro)
3. Animations auto-initialize via AnimationManager

## Performance Considerations

- **CSS animations over JavaScript** - Uses GPU-accelerated `transform` and `opacity`
- **IntersectionObserver** - No scroll event listeners
- **GSAP limited use** - Only for complex animations that CSS can't handle
- **Single RAF loop** - All components sync to same animation frame
- **Manual scroll restoration** - Prevents browser from fighting with Lenis
- **Image optimization** - Automatic via Sharp at build time
- **Font loading** - Uses FontFaceObserver in [src/scripts/classes/Preloader.js](src/scripts/classes/Preloader.js)
