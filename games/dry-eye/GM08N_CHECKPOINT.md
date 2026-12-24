# GM08N — packaged runtime acceptance

2026-12-24. Tested commit `5f3120972d82aa4685f845ea3bd6bfe0095bb9b3`.

CI: https://github.com/Vutovk31/Games3103/actions/runs/51641164805 — regression, browser and package-beta SUCCESS.

Package job 159625591162: actual extracted ZIP served over HTTP. Desktop 1440×900: ready 269 ms, rAF 60.36 Hz, scroll width 1440. Mobile 390×844: ready 143 ms, rAF 60.41 Hz, scroll width 390. Both passed meter and resource/error assertions. rAF is not GPU rendering throughput; ready is meter attachment, not full visual readiness. Width was measured, not asserted. No performance threshold was enforced.

Artifact: https://github.com/Vutovk31/Games3103/actions/runs/51641164805/artifacts/17791480876 (249582 bytes). GitHub outer artifact SHA256: `00ee6298d84553df4e5ed1344e3e57c8fe6024ac8f36b09bda2ce4b71c40853e`. Not independently downloaded or hashed in this cycle.

PASS: packaged HTTP smoke on both viewports; CI jobs. NOT TESTED: original Mira visual acceptance, physical device performance, GitHub Pages deployment, independent archive hash. No FIELD PASS. Main unchanged by this cycle. Next GM08O: release candidate, verify private asset exclusion and enforce packaged viewport checks; preserve original assets outside public delivery.
