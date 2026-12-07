# PROJECT_CONTEXT.md

## 1. Project Overview & Purpose
- **Site:** `jakeflatto.com` (personal portfolio, software engineering resume/projects, travel history, and personal interests site).
- **Architecture:** Static site generated with **Jekyll** using the **Cayman** remote theme, modular SCSS partials, data-driven Liquid components, and zero-dependency client-side JavaScript.
- **Deployment:** Source lives in `/src` and builds/deploys via **GitHub Actions** to **GitHub Pages**.

---

## 2. Tech Stack & Directory Structure
- **Core Stack:** Jekyll, Liquid, Kramdown, HTML5, SCSS/CSS3, Vanilla ES6+ JavaScript, Bash, GitHub Actions.
- **Directory Layout:**
  ```text
  /
  ├── bin/
  │   └── newpage                        # Repo-local bash script for scaffolding pages/collections with overwrite protection
  └── src/
      ├── _config.yml                    # Site configuration (Cayman remote theme, collections)
      ├── _data/
      │   ├── icons.yml                  # Unified 24x24 SVG icon registry (tech stack & social icons)
      │   ├── social_icons.yml           # Social icon SVG definitions
      │   ├── socials.yml                # Social/external links
      │   ├── docs.yml                   # Document asset paths (e.g., resume PDF)
      │   ├── images.yml                 # Key-to-image-path mapping for 3-tier image lookup
      │   ├── breadcrumbs.yml            # Global path & slug exclusion rules for breadcrumbs
      │   ├── work_history.yml           # Software engineering career timeline data
      │   └── travel_history.yml         # Travel history timeline data
      ├── _includes/
      │   ├── site-header.html           # Desktop inline nav + mobile hamburger menu (<= 768px)
      │   ├── breadcrumbs.html           # Dynamic breadcrumb trail with exclusion filtering
      │   ├── icon.html                  # Renders 24x24 SVG <path> with optional stroke & x/y offsets
      │   ├── social-icon.html           # Social icon SVG renderer
      │   ├── social-button.html         # Reusable CTA button (url, platform, text, target, classes)
      │   ├── tech-links.html            # Renders icon + stacked label links for project tech stacks
      │   ├── collection-grid.html       # Renders collection cards with 3-tier image lookup
      │   ├── age-gate.html              # Standalone age-gate overlay component
      │   ├── timeline.html              # Thin entrypoint orchestrator for interactive timelines
      │   └── timeline/
      │       ├── compute-axis.html      # Calculates min/max years and minimum-tick 3-year axis bounds
      │       ├── sort-entries.html      # Chronological sorting & start/end percentage precomputation
      │       ├── assign-lanes.html      # Vertical tie-stacking for points & shuffled lanes for ranges
      │       ├── axis.html              # Renders horizontal gradient track & 3-year ticks/labels above track
      │       ├── format-date.html       # Formats single dates & "Start – End" ranges with inherited precision
      │       ├── node.html              # Renders point/range triggers & delegates tooltip rendering
      │       └── tooltip.html           # Renders floating hover/focus popover card below track/node
      ├── _layouts/
      │   ├── default.html               # Base subpage layout
      │   └── homepage.html              # Full-viewport hero layout
      ├── _sass/
      │   ├── _homepage.scss             # Hero layout (object-position: center 67%, 1.8s rAF fade-in, 0.8s text cascade)
      │   ├── _nav.scss                  # Header navigation & mobile hamburger menu
      │   ├── _animations.scss           # Staggered cascadeReveal for .page-animate-in, .button-grid, .img-container
      │   ├── _media.scss                # Responsive media (.img-container 1:1 cover for multi-image rows, uncropped single)
      │   ├── _tech.scss                 # .tech-group, .tech-links (column icon + label stack), .tech-label
      │   └── _timeline.scss           # Generic .timeline styles (3-year ticks above, vertical stacks, range lanes, mobile list)
      └── _interests/                    # Collection content (e.g., music/genres/pop-punk.markdown)
  ```

### Key Data Schemas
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
- **Timeline Architecture (`timeline.html` + `timeline/`):**
  - **Axis Bounds (`compute-axis.html`):** Defaults to fitting the dataset's actual min/max years (`end_at_now` can be explicitly passed as `true` to extend to the current year). Snaps span to multiples of 3 years (`minimum 3 years`). Adds `+1` year to `max_year` when the latest date/end-date has sub-year precision (`month > 1` or `day > 1`) or `end_at_now == true`, preventing year-only end dates (e.g., `2027` on a `2021–2027` timeline) from overshooting to `2030`.
  - **Chronological Sorting (`sort-entries.html`):** Uses flat sortable strings (`YYYY-MM-DD-III|orig_idx`) and Liquid `| sort` (avoiding array-index sort exceptions in Jekyll Liquid) while preserving YAML declaration order on identical dates.
  - **Point Tie-Stacking:**
    - Point milestones sharing the same date (`diff < 0.05%`) remain at their exact `left: {{ start_pct }}%` coordinate and sprout downward vertically (`--stack-step: 28px`) connected by a `2px` vertical stem (`::before`).
  - **Shuffled Range Lanes (`assign-lanes.html`):**
    - Range entries (`year_end` present) sprout downward from the main track at `start_pct` and render a horizontal bar to `end_pct` ending in a `9px` dot, spaced at `--range-step: 14px`. Lanes are assigned via a prime-stepped hash (`(range_seq * 5 + 2) mod 7`) with collision checking and empty-slot compaction so adjacent ranges jump up and down organically without overlapping.
    - Hovering or focusing anywhere along a range (`.timeline-range-trigger` spanning `100%` of `span_pct`) highlights the bar and opens its tooltip.
  - **Jekyll `{% include %}` Constraints:** All `{% include %}` tags are kept on single lines and never use inline bracket indexing (`arr[i]`); array lookups are assigned to intermediate variables first.
- **24×24 Single-Path Icon System (`icon.html` + `icons.yml`):**
  - All icons normalize to `viewBox="0 0 24 24"` using `fill="currentColor"` (no `fill-rule="evenodd"` on `<path>` so multi-ring shapes like React render solid).
  - Source SVGs are pulled from **SVG Repo** (`svgrepo.com`) or official brand vectors and mathematically scaled/translated to `24×24`. Optional `stroke`, `offset_x`, and `offset_y` properties in `icons.yml` handle optical centering and weight matching without per-icon template overrides.
- **3-Tier Image Resolution:** Front matter image keys resolve sequentially via `src/_data/images.yml`, `/assets/images/<filename>`, or full URLs/paths.

---

## 4. Strict Constraints & Preferences
- **Palette & Styling:** Primary teal `#048c8c` (`$header-bg-color`), secondary purple `#7c0896` (`$header-bg-color-secondary`). Maintain `prefers-reduced-motion` support on all animations.
- **Generic Naming:** Do not use domain-specific class names (e.g., `.work-timeline`, `.tooltip-role`) on reusable components; use `.timeline`, `.tooltip-title`, `.tooltip-subtitle`, and `.tooltip-description`.
- **SCSS & Output Preferences:**
  - When updating SCSS or HTML files, provide the **full updated SCSS file** rather than partial diffs.
  - When asked for an SVG icon path, return only the `path: "..."` YAML line (plus optional `stroke`/`offset_x`/`offset_y` if needed) without boilerplate prose.
  - Prefer sourcing brand SVGs from **SVG Repo** (`svgrepo.com`) and scaling exact coordinates mathematically rather than hand-approximating shapes.
- **Liquid Syntax:** Never split `{% include ... %}` parameters across multiple lines and never pass bracket-indexed expressions (`list[idx]`) directly as include arguments.
