# Changelog

## 2026-12-28: Own server

- New homepage intro and share image: the site is for sharing things and hosting small projects.
- The family chat uses Claude Sonnet 5.6 instead of Opus 5.6, at half the price.
- The site can run on the devbox: Caddy serves it and a timer publishes `main` every minute (`server/`). DNS still has to be switched.
- Added `/family/`, with a login on the server and a chat about the family tree. The tree is stored on the server only.
- `family.html`, `assets/family.bin` and the old chat route stay until brondijk.xyz points at the server.

## 2026-12-28: New design

- Restyled the homepage and all project, blog and utility pages: white, one typeface, plain links, header that stays in view.
- Added a password-protected family page. Only the encrypted file is in the repository.

## 2026-10-03 — Taste Lab featured

- Made Taste Lab the featured homepage project and moved the World Cup Pool into Recent builds.
- Adapted the revised LinkedIn draft into its case study, highlighting €5,000 in annual software-fee savings, colleague feedback and shelf-life tests.
- Added the draft’s shelf-life report screenshot, labelled as synthetic demo data.

## 2026-10-03 — Live app screenshots

- Added real screenshots of the Taste Lab public demo and Thousand Nights homepage to their homepage cards and project pages.

## 2026-10-03 — Homepage screenshots

- Added Taskflow and Side quests project-page screenshots to the normal homepage.
- Display complete captures without cropping. Taskflow’s live domain is unavailable; its image shows the project overview.

All notable changes to the project list will be documented in this file.

## [1.5.0] - 2026-10-03

### Added
- Jimmy Joy Taste Lab project page (`taste-lab.html`): blind tasting platform, three workspaces, fixed report snapshots, public AI reports
- Thousand Nights project page (`thousand-nights.html`): 1,000 day reading machine, 3,000 selections, offline reading, private cross-device log
- "Recent builds" section on the homepage with a card for each of the two projects
- Social sharing cards for both project pages
- Both pages added to the sitemap
- Link to the open Taste Lab participant demo (/demo), which needs no account

## [1.4.0] - 2025-03-28

### Added
- Social sharing image for Global Rules page
- Open Graph and Twitter Card meta tags for better social media previews
- Image generator tool for creating custom social sharing images

## [1.3.1] - 2025-03-28

### Fixed
- Improved project card click behavior to properly redirect to respective websites
- Added cursor pointer to project cards for better usability

## [1.3.0] - 2025-03-28

### Improved
- Made project cards fully clickable for better user experience
- Added home page link to the site title in both pages for easier navigation

## [1.2.0] - 2025-03-28

### Added
- Implemented favicon across all pages
- Updated site.webmanifest with correct website information and theme colors

## [1.1.0] - 2025-03-28

### Changed
- Replaced DataVizLib project with "Windsurf / Cursor Global Rules"
- Added dedicated page for displaying Global Rules content

## [1.0.0] - 2025-03-28

### Added
- Initial website setup with dark, minimalist theme
- Added project: Flightvisualizer.com
- Added project: Taskflow-done.com
- Added project: CodeAnalyzer (in progress)
- Added project: DataVizLib (later replaced with Windsurf / Cursor Global Rules)


## 2026-09-12

- Added the public LinkedIn Order Visualizer demonstration to the homepage, with a responsive embed, screenshot and direct post fallback.
- Added an isolated premium homepage trial, including GitHub activity, project filters and a public Order Visualizer showcase.
