# AGENTS.md

## Project
Single-page, dependency-free static site ("炸绷器") that generates Chinese comedic phrases. No `package.json`, build step, tests, lint, or typecheck. Entry: `index.html`, which loads `styles.css` and `app.js`.

## Run & verify
- Serve from the repo root: `python -m http.server 8000` then open `http://localhost:8000/`.
- Opening via `file://` works, but auto-copy/share may be blocked; use localhost/HTTPS to verify clipboard behavior.
- No automated tests. Verify by exercising reroll, format selection, result, back, and crazy mode in a browser and watching the console.
- Headless Edge on this machine enforces a ~518px minimum CSS viewport, so `--window-size=390,...` does not emulate a phone. Use CDP `Emulation.setDeviceMetricsOverride` instead. Edge is at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`.

## Encoding gotcha
All source files are UTF-8 without BOM and contain Chinese. Do not use PowerShell 5.1 `Get-Content -Raw` / `Set-Content` to edit them (defaults to codepage 936 and corrupts the text); use the edit/write tools.

## Code map
- `app.js` is one IIFE. `POOL` is the 30-character bank from the original Apple Shortcuts "炸绷器". `FORMATS` holds the five templates: `AB`, `ABC`, `ABCCD`, `AB是个啥CD`, `AB也是CD了`; keep these exact (including the duplicated `C` in `ABCCD`).
- Each format has `slots`: the template positions actually used. Crazy mode picks one of these so the embedded phrase is never dropped by a shorter template.
- Normal flow: sample 4 distinct chars, render live format previews, tap one to show the result. Auto-copy is intentional; `copyText` falls back from `navigator.clipboard` to `document.execCommand`.
- `crazyPhrase()` recursively embeds the previous phrase into a random format slot (max 18 iterations, stops around 96 chars). Keep a bound on growth or output explodes.
- UI is two mutually exclusive `<section>`s toggled with the `hidden` attribute (`#pickView` / `#resultView`), mobile-first dark theme.

## Reference
The original shortcut screenshot is committed in Git but absent from the working tree; retrieve it with `git show HEAD:logic.jpg` when checking spec fidelity.
