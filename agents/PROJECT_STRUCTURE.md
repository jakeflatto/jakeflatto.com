# PROJECT_STRUCTURE.md

## Directory Structure
- **Directory Layout:**
  ```text
  /
  ├── bin/
  │   ├── newpage                               # Repo-local bash script for scaffolding pages/collections with overwrite protection
  │   └── update-structure                      # Repo-local Python tree generator for PROJECT_STRUCTURE.md
  └── src/
      ├── _data/                                # Jekyll YAML datasets for navigation, timelines, clips, links, and socials
      │   ├── af_clips.yml                      # Almost Friday clip registry (YouTube IDs, timestamps, categories, descriptions)
      │   ├── bcs_clips.yml                     # Business Casual clip registry (YouTube IDs, timestamps, categories, descriptions)
      │   ├── breadcrumbs.yml                   # Global path & slug exclusion rules for breadcrumbs
      │   ├── clip_categories.yml               # Category metadata (show, label, description) for clip tooltips
      │   ├── docs.yml                          # Document asset paths (e.g., resume PDF)
      │   ├── icons.yml                         # Unified 24x24 SVG icon registry (tech stack & social icons)
      │   ├── images.yml                        # Key-to-image-path mapping for 3-tier image lookup
      │   ├── links.yml                         # Named external URLs and labels for projects and resources
      │   ├── nav.yml                           # Primary navigation titles and paths
      │   ├── pop_punk_history.yml              # Pop-punk album timeline entries with year ranges and descriptions
      │   ├── socials.yml                       # Social/external links
      │   ├── travel_history.yml                # Travel history timeline data
      │   ├── tyso_clips.yml                    # Take Your Shoes Off clips (YouTube IDs, start/end times, categories, descriptions)
      │   ├── wg_clips.yml                      # We're Going... clips (YouTube IDs, timestamps, categories, descriptions)
      │   ├── work_history.yml                  # Software engineering career timeline data
      │   └── yt_clips.yml                      # Default YouTube clip registry (and custom per-show clip files)
      ├── _includes/                            # Reusable Jekyll/Liquid layout and content components
      │   ├── clip_collection/                  # Card, controls, and timestamp helpers for searchable clip galleries
      │   │   ├── card.html                     # Individual clip card (title, category badge, description, embed, HH:MM:SS/MM:SS timestamps)
      │   │   ├── controls.html                 # Search bar, 7-color category filter pills with tooltips, result count & "Clear filters" link
      │   │   └── format-timestamp.html         # Formats seconds into HH:MM:SS (truncated to MM:SS when hours == 0)
      │   ├── timeline/                         # Axis, lane, node, sorting, and tooltip helpers for interactive timelines
      │   │   ├── assign-lanes.html             # Vertical tie-stacking for points & shuffled lanes for ranges
      │   │   ├── axis.html                     # Renders horizontal gradient track & 3-year ticks/labels above track
      │   │   ├── compute-axis.html             # Calculates min/max years and minimum-tick 3-year axis bounds
      │   │   ├── format-date.html              # Formats single dates & "Start – End" ranges with inherited precision
      │   │   ├── node.html                     # Renders point/range triggers & delegates tooltip rendering
      │   │   ├── sort-entries.html             # Chronological sorting & start/end percentage precomputation
      │   │   └── tooltip.html                  # Renders floating hover/focus popover card below track/node
      │   ├── yt_iframe/                        # YouTube URL resolution and facade/overlay helpers
      │   │   ├── format-urls.html              # Resolves clip lookup, embed/watch URLs, and inline aspect-ratio/size CSS
      │   │   └── overlays.html                 # Renders "Replay clip" overlay and "Watch on YouTube" unavailable fallback
      │   ├── age-gate.html                     # Standalone age-gate overlay component
      │   ├── breadcrumbs.html                  # Dynamic breadcrumb trail with exclusion filtering
      │   ├── clip-collection.html              # Thin entrypoint orchestrator for searchable/filterable clip galleries
      │   ├── collection-grid.html              # Renders collection cards with 3-tier image lookup
      │   ├── footage-not-found.html            # Placeholder image for pages or collections with no entries
      │   ├── footer-socials.html               # Legacy LinkedIn, Instagram, and GitHub footer icon links
      │   ├── head-custom.html                  # Custom SVG favicon head link
      │   ├── hhdc-social.html                  # HHDC-specific Bluesky social icon link
      │   ├── icon.html                         # Renders 24x24 SVG <path> with optional stroke & x/y offsets
      │   ├── image.html                        # Resolves named images from images.yml with fallback alt/classes
      │   ├── lightbox.html                     # Modal markup and click/Escape behavior for .zoomable images
      │   ├── link.html                         # Named URL resolver with text, target, and CSS classes
      │   ├── nav-links.html                    # Desktop inline navigation built from site.data.nav
      │   ├── nav-menu.html                     # Mobile hamburger navigation with open/close and Escape handlers
      │   ├── resolve-image.html                # Three-tier image key/path resolution for layouts and pages
      │   ├── site-footer.html                  # Footer credits, social links, and GitHub Pages/Jekyll attribution
      │   ├── site-header.html                  # Desktop inline nav + mobile hamburger and theme toggle (<= 768px)
      │   ├── social-button.html                # Reusable CTA button (url, platform, text, target, classes)
      │   ├── social-group.html                 # Filters socials.yml by prefix or footer flag into social links
      │   ├── social-link.html                  # Resolves one socials.yml entry and renders its icon link
      │   ├── tech-group.html                   # Renders a labeled .tech-group from a tech/platform list
      │   ├── tech-link.html                    # Resolves an icon registry entry into a labeled technology link
      │   ├── timeline.html                     # Thin entrypoint orchestrator for interactive timelines
      │   └── yt-iframe.html                    # Thin entrypoint orchestrator for YouTube clip embeds
      ├── _interests/                           # Collection content (e.g., music/genres/pop-punk.markdown, comedy/podcasts/almost-friday.markdown)
      ├── _layouts/                             # Shared document layouts for subpages and the homepage
      │   ├── default.html                      # Dark-default subpage layout; restores saved theme before stylesheet rendering
      │   └── homepage.html                     # Full-viewport hero layout
      ├── _posts/                               # Jekyll blog posts; rendered in a list on blog.markdown
      ├── _projects/                            # Project collection content rendered by collection-grid
      │   ├── dylan-davies.markdown             # Solo music project, EP/album details, and streaming/social links
      │   ├── hhdc.markdown                     # HHDC NSFW movie-review project and age-gated content
      │   └── theory-of-solids.markdown         # Rock band bio, lineup, sound, and social links
      ├── _sass/                                # Modular Sass partials imported by assets/css/style.scss
      │   ├── _age-gate.scss                    # Fixed .age-gate-overlay, modal, warning, and action styles
      │   ├── _animations.scss                  # Staggered cascadeReveal for .page-animate-in, grids, and .clip-collection
      │   ├── _breadcrumbs.scss                 # Main-content spacing and .breadcrumbs typography
      │   ├── _buttons.scss                     # .custom-btn, .button-grid, and .grid-btn variants
      │   ├── _clips.scss                       # 7-color :root palette, .yt-clip-wrapper facade/overlays, and .clip-collection styles
      │   ├── _dark-theme.scss                  # Dark-theme surfaces, typography, component accents, and per-category palette variants
      │   ├── _footer.scss                      # Sticky flex footer layout, slim credits, and purple attribution-link hover
      │   ├── _homepage.scss                    # Hero layout (object-position: center 67%, 1.8s rAF fade-in, 0.8s text cascade)
      │   ├── _lightbox.scss                    # Zoomable image hints and fullscreen .lightbox-overlay styles
      │   ├── _media.scss                       # Responsive media (.img-container 1:1 cover for multi-image rows, uncropped single)
      │   ├── _nav.scss                         # Header navigation, mobile hamburger, and right-aligned mobile theme toggle
      │   ├── _page-headers.scss                # Page title and subtitle spacing/color under .main-content
      │   ├── _social.scss                      # Responsive .social-links layout and icon hover styles
      │   ├── _tech.scss                        # .tech-group, .tech-links (column icon + label stack), .tech-label
      │   ├── _timeline.scss                    # Generic .timeline styles (3-year ticks above, vertical stacks, range lanes, mobile list)
      │   └── _variables.scss                   # Cayman theme colors, icon sizes, and CSS palette variables
      ├── _swe/                                 # Software-engineering project collection entries
      ├── assets/                               # Compiled styles, documents, images, and browser scripts
      │   ├── css/                              # Sass entrypoint directory for Jekyll stylesheet output
      │   │   └── style.scss                    # Imports Cayman/theme variables and modular partials, including dark theme last
      │   ├── docs/                             # Downloadable documents referenced by docs.yml/social buttons
      │   │   └── jake_flatto_resume.pdf        # Jake Flatto's resume document
      │   ├── images/                           # Page, collection, interest, and project image assets
      │   └── js/                               # Client-side clip filtering and YouTube facade behavior
      │       ├── clip-collection.js            # Live title/description search, category pill filtering, and IntersectionObserver infinite scroll
      │       ├── theme-toggle.js               # Accessible theme toggle; dark default with persisted light/dark preference
      │       └── yt-iframe.js                  # Click-to-play thumbnail facade, single-player lifecycle, end-time pause/reset, and onError fallback
      ├── 404.html                              # Custom centered not-found page
      ├── _config.yml                           # Site configuration (Cayman remote theme, collections)
      ├── about.markdown                        # Personal bio, origin/travel questions, and embedded YouTube clip
      ├── blog.markdown                         # Blog index that lists _posts or shows the empty-state image
      ├── index.markdown                        # Homepage hero content and tagline
      ├── interests.markdown                    # Interests collection-grid entry point
      ├── projects.markdown                     # Projects collection-grid entry point
      └── software_engineering.markdown         # Resume/social buttons, career timeline, and SWE projects grid
  ```
