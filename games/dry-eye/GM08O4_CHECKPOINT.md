# GM08O.4 — Security acceptance

2026-12-25 UTC. Tested commit `22a8e77ffe2d9424033514098d3921d78d3f4235`.

Run 73: https://github.com/Vutovk31/Games3103/actions/runs/51699779835

All three jobs succeeded: regression, browser, package-beta. Package job 159819552361 logs explicitly report `PASS: unlisted synthetic file excluded` and `PASS: symlink rejected before ZIP creation`. Packaged HTTP readiness: desktop 498 ms / 60.47 Hz / width 1440; mobile 210 ms / 60.26 Hz / width 390. Both performance gates passed.

Artifact 17813464261, 247939 bytes, GitHub-reported SHA256 `8b462838b238f8815cfd764308c02b521cb1bba60c8b2ac2c1777eafbc884dd2` (outer artifact, not independently hashed).

PASS: CI security scenarios and regression. NOT TESTED: physical devices, original private character visuals, GitHub Pages. No release or main change. Next: GM08P, inspect Pages configuration and prepare branch-scoped deployment of allowlisted runtime only. Do not expose private assets.
