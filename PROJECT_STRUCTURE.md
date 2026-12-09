# PROJECT_STRUCTURE.md

## Directory Structure
- **Directory Layout:**
  ```text
  /
  ├── bin/
  │   └── newpage                                # Repo-local bash script for scaffolding pages/collections with overwrite protection
  └── src/
      ├── _config.yml                            # Site configuration (Cayman remote theme, collections)
      ├── _data/
      │   ├── icons.yml                          # Unified 24x24 SVG icon registry (tech stack & social icons)
      │   ├── social_icons.yml                   # Social icon SVG definitions
      │   ├── socials.yml                        # Social/external links
      │   ├── docs.yml                           # Document asset paths (e.g., resume PDF)
      │   ├── images.yml                         # Key-to-image-path mapping for 3-tier image lookup
      │   ├── breadcrumbs.yml                    # Global path & slug exclusion rules for breadcrumbs
      │   ├── work_history.yml                   # Software engineering career timeline data
      │   ├── travel_history.yml                 # Travel history timeline data
      │   ├── yt_clips.yml                       # Default YouTube clip registry (and custom per-show clip files)
      │   └── clip_categories.yml                # Category metadata (show, label, description) for clip tooltips
      ├── _includes/
      │   ├── site-header.html                   # Desktop inline nav + mobile hamburger menu (<= 768px)
      │   ├── breadcrumbs.html                   # Dynamic breadcrumb trail with exclusion filtering
      │   ├── icon.html                          # Renders 24x24 SVG <path> with optional stroke & x/y offsets
      │   ├── social-icon.html                   # Social icon SVG renderer
      │   ├── social-button.html                 # Reusable CTA button (url, platform, text, target, classes)
      │   ├── tech-links.html                    # Renders icon + stacked label links for project tech stacks
      │   ├── collection-grid.html               # Renders collection cards with 3-tier image lookup
      │   ├── age-gate.html                      # Standalone age-gate overlay component
      │   ├── timeline.html                      # Thin entrypoint orchestrator for interactive timelines
      │   ├── timeline/
      │   │   ├── compute-axis.html              # Calculates min/max years and minimum-tick 3-year axis bounds
      │   │   ├── sort-entries.html              # Chronological sorting & start/end percentage precomputation
      │   │   ├── assign-lanes.html              # Vertical tie-stacking for points & shuffled lanes for ranges
      │   │   ├── axis.html                      # Renders horizontal gradient track & 3-year ticks/labels above track
      │   │   ├── format-date.html               # Formats single dates & "Start – End" ranges with inherited precision
      │   │   ├── node.html                      # Renders point/range triggers & delegates tooltip rendering
      │   │   └── tooltip.html                   # Renders floating hover/focus popover card below track/node
      │   ├── yt-iframe.html                     # Thin entrypoint orchestrator for YouTube clip embeds
      │   ├── yt_iframe/
      │   │   ├── format-urls.html               # Resolves clip lookup, embed/watch URLs, and inline aspect-ratio/size CSS
      │   │   └── overlays.html                  # Renders "Replay clip" overlay and "Watch on YouTube" unavailable fallback
      │   ├── clip-collection.html               # Thin entrypoint orchestrator for searchable/filterable clip galleries
      │   └── clip_collection/
      │       ├── controls.html                  # Search bar, 7-color category filter pills with tooltips, conditional result count & "Clear filters" link
      │       ├── card.html                      # Individual clip card (title, category badge, description, embed, HH:MM:SS/MM:SS timestamps)
      │       └── format-timestamp.html          # Formats seconds into HH:MM:SS (truncated to MM:SS when hours == 0)
      ├── _layouts/
      │   ├── default.html                       # Base subpage layout
      │   └── homepage.html                      # Full-viewport hero layout
      ├── _sass/
      │   ├── _homepage.scss                     # Hero layout (object-position: center 67%, 1.8s rAF fade-in, 0.8s text cascade)
      │   ├── _nav.scss                          # Header navigation & mobile hamburger menu
      │   ├── _animations.scss                   # Staggered cascadeReveal for .page-animate-in, grids, and .clip-collection
      │   ├── _media.scss                        # Responsive media (.img-container 1:1 cover for multi-image rows, uncropped single)
      │   ├── _tech.scss                         # .tech-group, .tech-links (column icon + label stack), .tech-label
      │   ├── _timeline.scss                     # Generic .timeline styles (3-year ticks above, vertical stacks, range lanes, mobile list)
      │   └── _clips.scss                        # 7-color :root palette, .yt-clip-wrapper facade/overlays, and .clip-collection styles
      ├── assets/
      │   └── js/
      │       ├── yt-iframe.js                   # Click-to-play thumbnail facade, single-player lifecycle, end-time pause/reset, and onError fallback
      │       └── clip-collection.js             # Live title/description search, category pill filtering, and IntersectionObserver infinite scroll
      └── _interests/                            # Collection content (e.g., music/genres/pop-punk.markdown, comedy/podcasts/almost-friday.markdown)
  ```
