# Frontend Architecture

- **Routing:** Next.js App Router (`src/app/*/page.tsx`). Dynamic detail routes: `/departments/[slug]`, `/doctors/[slug]`.
- **Providers:** `AppProviders` (`src/components/providers/AppProviders.tsx`) manages locale (`en`, `hi`, `mr`), `document.documentElement.lang`, `document.title`, `reduceMotion` toggle, and Lenis ↔ GSAP `ScrollTrigger` sync (`autoRaf: false`).
- **Performance:** Heavy 3D hero (`HeroCanvas`) loaded via `next/dynamic(..., { ssr: false })` so primary headline & CTAs paint immediately. Doctor portraits stored as optimized WebP (~36–44 kB each) under `public/images/doctors/`.
- **Accessibility:** Skip link, semantic landmarks, keyboard-operable body map & floor plan SVG hotspots, focus-visible rings, and OS + explicit Reduce Motion support.
- **Error Resilience:** `CanvasErrorBoundary` wraps `<Canvas>` with static image fallback (`/images/hero-fallback.jpg`).
