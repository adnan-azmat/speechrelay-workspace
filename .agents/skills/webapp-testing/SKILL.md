---
name: webapp-testing
description: Use to drive a SpeechRelay Next.js site (www, docs, play, control) or any local web page in a headless browser with Python Playwright — capture the 375/768/1440px screenshots, check keyboard focus, read console errors, or reproduce a UI bug.
---

# Web app testing

Adapted from anthropics/skills `webapp-testing` (Apache-2.0); see `../SOURCES.md`.
The site repository's own `AGENTS.md` and existing test setup come first; use
this when a repository has no ready script for the evidence you need.

## Approach

1. Static HTML: read the file for selectors, open it with a `file://` URL.
2. A site that is not running: start it under `scripts/with_server.py`, which
   waits for the port, runs your script and stops the server. Run it with
   `--help` first and call it as a black box; do not read its source.

   ```bash
   python /home3/adnan/repos/SpeechRelay/.agents/skills/webapp-testing/scripts/with_server.py \
     --server "npm run dev" --port 3000 -- python check.py
   ```
3. A running site: reconnaissance, then action. Load the page, wait for
   `networkidle`, screenshot or list elements, then choose selectors from what
   rendered.

```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for width in (375, 768, 1440):
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.goto("http://localhost:3000/")
        page.wait_for_load_state("networkidle")
        page.screenshot(path=f"shot-{width}.png", full_page=True)
        page.keyboard.press("Tab")
        print(width, page.evaluate("document.activeElement.outerHTML.slice(0, 120)"), errors)
        page.close()
    browser.close()
```

## Rules

- Inspect every screenshot yourself before accepting it (the `speechrelay-ui`
  skill's screenshot critique); taking it is not reviewing it.
- Prefer role and text selectors (`get_by_role`, `text=`) over brittle CSS.
- Wait for conditions (`wait_for_selector`, `networkidle`), not fixed timeouts.
- Write screenshots and scripts to a scratch directory, never into a
  repository, unless the task asks for committed evidence.
- Use local servers and fixtures. Pointing a script at production or a real
  account is a live check and follows the owner gates in `AGENTS.md`; never
  type real credentials into a script.
