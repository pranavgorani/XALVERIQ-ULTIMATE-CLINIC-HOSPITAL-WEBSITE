# Performance Testing

## Verified Optimizations
- 3D Hero uses single-pass medical-glass `meshPhysicalMaterial` (`transparent opacity={0.86}`) instead of multi-pass `transmission`, delivering a **6× speedup** in headless software WebGL (`4 → 25 FPS` desktop).
- 6 unique Indian doctor portraits optimized to WebP (`36–44 kB` each vs `~540 kB` JPGs).
- `HeroCanvas` dynamically imported (`ssr: false`) and paused when off-screen (`IntersectionObserver`) or tab hidden (`visibilitychange`).
- Lean First Load JS: `103 kB` shared, `~201 kB` on `/`.

## Pending Production Audit
- Run Lighthouse CI & real-device iOS/Android profiling against staging/production URL to capture Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`).
