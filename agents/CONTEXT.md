# CONTEXT.md

## 1. Project Overview & Purpose
- **Site:** `jakeflatto.com` (personal portfolio, software engineering resume/projects, travel history, and personal interests site).
- **Architecture:** Static site generated with **Jekyll** using the **Cayman** remote theme, modular SCSS partials, data-driven Liquid components, and zero-dependency client-side JavaScript in `/assets/js/`. Standard pages default to dark theme, with a persistent light-theme option; the separate homepage layout remains unchanged.
- **Deployment:** Source lives in `/src` and builds/deploys via **GitHub Actions** to **GitHub Pages**.

---


## 2. Tech Stack & Key Data Schemas
- **Core Stack:** Jekyll, Liquid, Kramdown, HTML5, SCSS/CSS3, Vanilla ES6+ JavaScript, Bash, Google Apps Script, GitHub Actions.

- **Timeline Data (`src/_data/*.yml`):**
  ```yaml
  - day: 5            # Optional (1-31); omitted defaults to 1st of month for positioning
    month: 12         # Optional (1-12); omitted defaults to 1 (Jan) for positioning & displays year-only
    year: 2015        # Required (YYYY)
    day_end: 10       # Optional; inherits start day if month_end is set without day_end
    month_end: 6      # Optional; inherits start month & day if year_end is set without month_end
    year_end: 2019    # Optional; presence converts milestone point into a horizontal range span
    title: "..."      # Required
    subtitle: "..."   # Optional
    location: "..."   # Optional (rendered inline with date as "Date · Location")
    description: "..." # Optional
  ```
- **YouTube Clips Data (`src/_data/yt_clips.yml` or custom data files):**
  ```yaml
  snake_case_key:      # Punctuation/apostrophes stripped before snake_case conversion
    id: "q6EoRBvdVPQ"  # Required YouTube video ID
    start: 43          # Optional integer seconds (defaults to 0)
    end: 65            # Optional integer seconds; triggers custom end-time pause & replay overlay
    title: "..."       # Optional; used for card heading and accessible iframe title (falls back to Title-Cased key)
    category: "..."    # Optional; matched against clip_categories.yml for display label, color index, and tooltip
    description: "..." # Optional; rendered below card title and indexed by live search
  ```
- **Clip Categories Metadata (`src/_data/clip_categories.yml`):**
  ```yaml
  af-character:
    show: "Almost Friday" # Optional show namespace filter (matched via include.show)
    label: "Character"
    description: "The boys or their guests show off one of their classic original characters."
  ```
- **Icon Registry (`src/_data/icons.yml`):**
  ```yaml
  platform_key:
    label: Display Name
    url: "https://..."
    stroke: 0.35      # Optional; adds stroke="currentColor" stroke-width="..." stroke-linejoin="round"
    offset_x: 0.85    # Optional; translates path within 24x24 viewBox
    offset_y: 0       # Optional; translates path within 24x24 viewBox
    path: "M..."      # Single <path d="..."> normalized to viewBox="0 0 24 24"
  ```

---

## 3. Key Architectural Decisions & Reasoning
- **YouTube Clip Facade & Custom End-Time Controller (`yt-iframe.html` + `assets/js/yt-iframe.js`):**
  - **Thumbnail Facade (`https://ytimg.com<id>/hqdefault.jpg`):** Browsers cap active WebGL contexts at 8–16 per tab on mobile, causing tabs to crash when scrolling through 75+ live YouTube `<iframe>` players. Rendering static thumbnail buttons until clicked and tearing down any previously active `YT.Player` (`window.teardownYtClip`) caps GPU usage at **1 active player** per page.
  - **Iframe `load` Handshake & Touch Autoplay:** `yt-iframe.js` preloads `https://youtube.com` on page load, waits for the dynamically injected `<iframe>`'s `load` event before instantiating `YT.Player`, and mutes on touch devices (`navigator.maxTouchPoints > 0`) inside `onReady` so mobile browsers allow single-tap playback.
  - **End-Time Enforcement & Scrub Detection:** Uses `&start=` without `&end=` in the embed URL so YouTube never enters its native `ENDED` screen (which rewinds to `0:00`). A 200ms playback interval pauses at `endTime` and displays `.yt-replay-overlay` (`pointer-events: none` on backdrop, `pointer-events: auto` on `.yt-replay-badge` `<button>`). Reclaiming focus (`iframe.blur(); window.focus();`) when the overlay appears allows `window.blur` (plus a `> 1.5s` timestamp jump check) to detect clicks anywhere else in the iframe and permanently disable the clip reset until page refresh.
  - **Fullscreen Controls:** Touch devices retain YouTube's native fullscreen control because mobile browsers may reject fullscreen requests on the page's wrapper element. Secure desktop browsers hide YouTube's control (`fs=0`) and show a wrapper fullscreen button; the replay overlay remains available in that mode. Native mobile fullscreen is inside YouTube's cross-origin iframe, so the replay overlay becomes visible after the user exits fullscreen. Version the player script URL with `site.github.build_revision` to prevent production browsers from reusing stale JavaScript after deployment.
  - **Embed-Restricted Fallback (`onError`):** Catches YouTube embed-disabled errors (`101`/`150`) and displays `.yt-unavailable-overlay` with a direct `https://youtube.com<id>&t=<start>s` button.
- **Searchable & Paginated Clip Collections (`clip-collection.html` + `assets/js/clip-collection.js`):**
  - **Pagination + Full-Collection Filtering:** Renders an initial batch (`page_size`, default `10`) and reveals subsequent batches via `IntersectionObserver` (`300px` bottom margin). Typing in the search box or selecting a category pill bypasses pagination to reveal all matching clips across the dataset with a staggered `cascadeReveal` animation, while tearing down hidden players.
  - **Shareable Clip Links:** Each card's Share button copies a URL with the page's trailing slash removed and its stable YAML entry key in a `?clip=<key>` query parameter, falling back to a selection-based copy for browsers without a working Clipboard API. Accessible success feedback fades after two seconds. Opening the URL initializes an exact-key filter, fills the search field with the clip title, reveals the card even when it is beyond the initial page, and scrolls it into view. Editing search or selecting a category resumes normal filtering.
  - **7-Color CSS Palette & Tooltips:** Defines `--color-teal` (`#048c8c`), `--color-purple` (`#7c0896`), `--color-cobalt` (`#1b59b5`), `--color-crimson` (`#b81d5b`), `--color-amber` (`#b35900`), `--color-emerald` (`#167a44`), and `--color-indigo` (`#4338ca`) in `:root`, cycling `forloop.index0 | modulo: 7` across categories. Category pills and card badges render CSS `::after` tooltips (`width: 240px`) from `clip_categories.yml` on hover and `:focus-visible`.
  - **Google Sheets Export Workflow:** A custom Google Apps Script menu (`Jekyll Export > Generate yt_clips.yml`) converts `MM:SS` / `HH:MM:SS` / Sheets `Date` durations into integer seconds and generates `snake_case` YAML keys (stripping apostrophes/punctuation first so `"Jeremy's Favorite Flag"` becomes `jeremys_favorite_flag`).
- **Timeline Architecture (`timeline.html` + `timeline/`):**
  - **Axis Bounds (`compute-axis.html`):** Fits dataset min/max years (`end_at_now` optional), snaps span to multiples of 3 years (min 3), and adds `+1` year to `max_year` when sub-year precision is present.
  - **Chronological Sorting & Lanes (`sort-entries.html`, `assign-lanes.html`):** Flat sortable strings (`YYYY-MM-DD-III|orig_idx`) preserve YAML order on ties; points stack vertically (`--stack-step: 28px`) and ranges use prime-stepped lane hashing (`(range_seq * 5 + 2) mod 7`) with empty-slot compaction. Kept in Liquid so initial track height computes at build time without layout shift.
- **24×24 Single-Path Icon System & 3-Tier Image Resolution:** All icons normalize to `viewBox="0 0 24 24"` using `fill="currentColor"` without `fill-rule="evenodd"`. Front matter images resolve sequentially via `src/_data/images.yml`, `/assets/images/<filename>`, or full URLs/paths.
- **Persistent Dark Theme (`src/_layouts/default.html`, `src/_includes/site-header.html`, `src/assets/js/theme-toggle.js`, `src/_sass/_dark-theme.scss`):** Standard pages start with `data-theme="dark"`; an early head script honors a saved `site-theme=light` preference before styles render. The header toggle updates its accessible label/pressed state and persists either selection in `localStorage`. The homepage uses a separate layout, has no toggle, and is not affected by the theme stylesheet.
  - `_dark-theme.scss` is imported last so its overrides take precedence. It supplies dark surfaces and readable text, teal/purple accents for quote and code blocks, teal timeline card tops, colored hover states for in-content social/technology icons, and lighter per-category variants for clip pills and badges.
  - Keep clip category color indices (`data-color-index`) distinct in dark mode; generic pill/badge rules can override the seven-color category mapping if they are more specific.

---

## 4. Strict Constraints & Preferences
- **Palette & Styling:** Primary teal `#048c8c` (`$header-bg-color`), secondary purple `#7c0896` (`$header-bg-color-secondary`), plus the 5 jewel-toned accents in `:root`. Maintain `prefers-reduced-motion` support on all animations.
- **Dark Theme:** Keep dark as the default for standard pages while honoring an explicit saved light preference. Preserve the homepage's separate behavior. Keep the header theme toggle beside the hamburger on mobile, and use the secondary purple hover color for the footer attribution links.
- **Sass Compatibility (`libsass`):** When Sass interpolation is used in `color-mix(in srgb, ...)` expressions, wrap the expression in `unquote("...")`; raw CSS `color-mix` declarations are also used. Avoid `width: max-content` inside pseudo-elements. Prefix heading overrides inside `.main-content` (e.g., `.main-content .clip-card-title`) to beat Cayman theme heading margins.
- **Generic Naming:** Do not use domain-specific class names on reusable components (use `.timeline`, `.clip-collection`, `.yt-clip-wrapper`, etc.).
- **SCSS & Output Preferences:**
  - When updating SCSS or HTML files, provide the **full updated file** (or split HTML and `<script>` cleanly if a single response would exceed output length limits).
  - When asked for an SVG icon path, return only the `path: "..."` YAML line (plus optional `stroke`/`offset_x`/`offset_y` if needed) without boilerplate prose.
  - Prefer sourcing brand SVGs from **SVG Repo** (`svgrepo.com`) and scaling exact coordinates mathematically.
- **Liquid Syntax:** Never split `{% include ... %}` parameters across multiple lines in single-line contexts, never pass bracket-indexed expressions (`entry[0]`, `arr[i]`) directly as include arguments (assign to intermediate variables first), and avoid variable name collisions between parent includes and child includes (e.g., `lookup_clip` vs. `clip`).

---

## 5. Current State & Next Steps
- **Working:**
  - Modular `yt-iframe` component (`yt-iframe.html`, `yt_iframe/format-urls.html`, `yt_iframe/overlays.html`, `assets/js/yt-iframe.js`) with thumbnail facade, single-tap mobile playback, custom end-time stop/replay overlay, scrub/blur dismissal, and embed-restricted fallback.
  - Modular `clip-collection` component (`clip-collection.html`, `clip_collection/controls.html`, `clip_collection/card.html`, `clip_collection/format-timestamp.html`, `assets/js/clip-collection.js`) with live search, 7-color category filters + hover/focus tooltips, `IntersectionObserver` infinite scroll pagination, responsive mobile card headers (`0.6rem` gap), and exact-key `?clip=<key>` share links that bypass pagination and scroll to the requested card.
  - Fixed `_media.scss` dangling comma selector merge affecting the About Me `.img-container` alignment.
  - Interactive `timeline` component, 24×24 icon registry, breadcrumbs, and mobile navigation.
  - Persistent dark-by-default theme for standard pages, with saved light preference, mobile header toggle, purple footer-credit hover, and dark-mode clip/quote/code/timeline/icon palette treatments.
- **Potential Next Steps:**
  - Optionally split `src/_sass/_clips.scss` into modular sub-partials (`_yt-iframe.scss` and `_clip-collection.scss`) to mirror the Liquid/JS component split.
  - Continue populating show clip collections (e.g., `almost-friday.markdown`) via the Google Sheets YAML exporter.