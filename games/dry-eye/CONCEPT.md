# Games3103 — Dry Eye / Сухой глаз

Owner direction, 2026-12-24. P0: restore playable game before visual expansion.

## Platform
Proposed independent routes: `/games/dry-eye/` and `/games/city-drive/`; root becomes game launcher after migration and regression. Preserve existing root and Git history until verified. City Drive source not yet identified.

## Character direction
Photorealistic adult characters, natural anatomy, skin texture, lighting, expressive faces, attractive styling, smooth blinking, gaze and breathing. Eye mechanics are secondary to the character presentation. Remove fantasy multi-eye characters from active roster after replacement is verified. Preserve game logic and tests where applicable.

Reference roster supplied by owner: Mira AV-01 v2.0 (27), Amelia AV-02 v2.3 (19), Max AV-03 v2.1 (28). Proposed default: Mira. Model sheets are visual references, not rigged assets. Do not claim 3D assets exist.

## Recovery sequence
1. Reproduce startup failure and inspect console, paths and existing tests.
2. Restore playable baseline and isolate game directory with backward-compatible routes.
3. Implement realistic character assets and animation; remove obsolete active assets after verification.
4. Validate desktop/mobile controls, timer, restart, pause, persistence, asset loading and GitHub Pages routes.
5. Migrate City Drive only when source is available.

## Acceptance
No uncaught startup errors; game starts, controls work, timer and restart work; no missing assets; visual acceptance against owner references; no regression in other games. Browser and deployment PASS require actual evidence.

Current status: concept only; runtime recovery and migration pending.
