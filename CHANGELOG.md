# Changelog

All notable changes to this theme. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

Earlier versions (1.1.0 to 1.3.0, January to November 2026) were not tagged.

## [Unreleased]

### Added

- About profile page: with an `about:` block in the About front matter, a sidebar (a flipping avatar, name, links, a profiles fold with verified marks, an OpenPGP link) and a terminal-style column (`$ cat bio.txt`, an OpenPGP sheet with the key in a fold and a copy button, `$ ls certs/` with category buttons, `+ N more` and a lightbox) from `data/certs.json`. Every part shows only when its data is there; without the block the page is the title and the text, as before. The bio and the certificate list, folded courses included, are in the Pagefind index, and a search hit opens the fold that holds it. Files: `about/list.html`, `partials/about-cert.html`, `31-about.css`, `about.js`; `about_*` and `close` keys in `i18n`.
- `partials/icon.html`: one icon set for the footer and the About page (GitHub, Bluesky, Instagram, Mastodon, Harbor, YouTube, LinkedIn, ORCID, Ko-fi, podcast, GnuPG); a site's `assets/icons/<name>.svg` replaces an icon.
- `.leporello`: the code block's continuous-feed paper on any element.

### Changed

- The footer icons come from `partials/icon.html`; the footer looks the same.

### Fixed

- Language switcher: a language is offered when the page has its own file in it (`page.en.md`, `_index.en.md`). Translated sections, like a section page in three languages, had no switcher, because only translated articles or languages with articles counted.

## [2.0.1] - 2026-12-23

### Fixed

- Builds without deprecation warnings on Hugo 0.169.0 and newer (themes.gohugo.io uses 0.173.0): `.Description` instead of `.Params.description`, and the summary box reads `.RawSummary` there (`partials/raw-summary.html`), `.Params.summary` on older versions.
- CI also builds the example site with Hugo 0.173.0.

## [2.0.0] - 2026-12-23

### Added

- `params.logo`: `name` sets the header logo `~/<name>` (also the shell path, the print and cookie prompts); defaults to the site title in lower case as a path. An optional `subtitle` shows under the logo and becomes the 404 title and the OG image prompt.
- `params.license`: `name` and `url` of the content licence in the footer.
- `params.podcast.meanwhile`: `name`, `url` and `data` (a file in the site's `data/` folder) for the episode list in the podcast "Coming soon" box.
- `menu_about` in the theme's `i18n` (`About` in every language).
- The fonts ship with the theme (`static/fonts/`, `static/css/fonts.css`), with their SIL Open Font License files.
- Section folders can have any name: the theme picks layout, colour and home page slot by the section type (`.Type`), which a `[[cascade]]` in `hugo.toml` sets (`type = "versek"` for `/poems/`). A folder named after a type works as before. `partials/section-url.html` returns the section of a type. The example site uses `philosophy/` and `poems/`.
- `go.mod` with the module path `github.com/brtkcs/brtkcs-theme/v2`, so the theme can be imported as a Hugo module; `theme.toml`, a screenshot and a thumbnail for themes.gohugo.io; a demo of the example site on GitHub Pages.
- A default home page hero: `home_motto` and `home_tagline` from the site's `i18n`, without animation; nothing is shown without a motto.

### Changed

- **Breaking:** what was brtkcs.com's own content moved out of the theme. A site that relied on it needs its own copy: the motto, tagline and manifesto strings (`home_*`, `werkstatt_*`), the manifesto layout (`_default/werkstatt.html`, `24-werkstatt.css`), the linked hero, and the certificate gallery (`partials/certs-gallery.html`, `certs-gallery.js`, `15-certs.css`, `certs_intro`, `close`). The About page renders a site's `partials/certs-gallery.html` when there is one.
- **Breaking:** the footer shows no licence without `params.license`; the About link appears only when an `/about/` page exists in some language.
- OG images: `@<author>` only with `params.author`, the domain from `baseURL`, the prompt from `params.logo`.
- The 404 link back reads "back to the home page" by default.
- Menu: the current section shows as a section-coloured segment of the pen line under the header, with soft ends, instead of a 2px line under the item; it slides to the item under the pointer. Without JavaScript the line under the item stays. Research and About have their own colour (secondary text, text); the menu colours live in `03-header.css` only.
- The default home hero has no animation: the hover side lines and the sliding manifesto teaser are gone from `23-home.css`, with the unused `.hero-title` and `.hero-subtitle` rules.
- Stylesheet parts from the site's `assets/css/parts/` are concatenated together with the theme's in file-name order.
- **Breaking:** `18-werkstatt-content.css` is now `18-content.css` (article headings, quotes and tables); a site override under the old name no longer applies.
- Code comments in JavaScript, CSS and templates are in English; the built site is unchanged.
- The theme works from a subfolder (`baseURL = "https://example.org/sub/"`): fonts, favicon, Pagefind, podcast audio and images and the language fallback links go through `relURL`, and `fonts.css` uses relative paths. `site.js` and `shell.js` are processed as templates (`resources.ExecuteAsTemplate`).

### Removed

- The fixed `~/brtkcs` logo, the `CC BY-NC-SA 4.0` footer licence and the Tinnitus Napló link from the theme.

### Fixed

- Header between 901 and 960 px: the buttons on the right ran past the header line, and Firefox broke the logo prompt at its slashes. The mobile header now lasts up to 960 px, the logo prompt never wraps, and the menu gap is 0.75rem up to 1100 px.

## [1.6.0] - 2026-12-22

### Added

- Harbor profile: `params.social.harbor` adds a lighthouse icon to the footer and an invisible `<link rel="me">` to the head of every page.
- Podcast show notes: an Obsidian link to another episode, `[[file name]]`, `[[Episode title]]` or `[[target|text]]`, becomes a link to that episode's page. It shows the text after `|`, otherwise the episode title; a link to an episode that is not published stays plain text.
- Mini-shell in the `$_` panel: a terminal window with a free prompt. `ls [section]` lists articles (newest first) or, with `ls tags`, the tags by count; `cd <place>` navigates (sections, `about`, `tags`, `tags/<tag>`, `werkstatt`, `~`, `..`); `grep [-l] [--tag=<tag>] <word> [<place>/]` searches with Pagefind; `help` lists the commands. Plain text searches; Tab completes places and tags on desktop. The title bar dots are buttons: red closes, yellow collapses to the prompt, green maximizes. Messages come from `i18n` (hu, en, de); without JavaScript the panel shows the section list as before.

### Changed

- `assets/js/grep.js` is now `assets/js/shell.js`; the search input's id is `sh-input` instead of `grep-input`. Pages carry hidden `data-pagefind-filter` elements for `section` and `tag`, and each language gets an `ls/index.<lang>.json` file.
- Quote boxes have an olive line with round ends on the left, on screen. The epigraph keeps its purple edge.
- Inline code has a faint olive background and less padding, on screen.
- Code blocks: a narrow margin replaces the empty line above and below the code. The copy button sits at the end of the first line, which wraps before it.
- Tag map on phones: the box is 65% of the screen height instead of 55%; the graph spreads vertically to fill it, and labels on the left half sit left of their point, so the map is centred. Desktop is unchanged.

### Fixed

- A long inline code string without spaces wraps instead of widening the page on mobile.
- Tag map on phones: labels no longer touch neighbouring points and labels when the view is zoomed out.
- Tag map and mini-map: the layout is the same on every load. Firefox sometimes measured the labels before the font for accented letters (ő, ű) had loaded.

## [1.5.0] - 2026-12-16

### Added

- Copy button on code blocks: an icon in the block's top margin, a tick for two seconds after copying. A hand-written `<button class="code-copy">` next to a `<pre>` works the same way (brtkcs.com uses it on the About PGP key). Hidden without JavaScript and in print; the script loads only on pages with a code block.

### Changed

- Pen strokes: a faint hand-drawn line under the header and as the content `hr`; screen only, plain in print. Links keep no underline.
- Callouts: a thin, faint border in place of the inset ring, with inner padding and a fainter shadow; research callouts keep their look with a 1px frame in their accent at half strength. Screen only.
- Cookie notice: a standalone box in the bottom-right corner instead of a full-width bar, with a terminal line on top (`~/brtkcs $ cat cookies.txt`); on mobile an even margin on both sides.
- Text at 115% on screen, the column scaled with it (41.25rem, 759px at the default size); rem now follows the browser's font size setting. The tags page is 960px wide, the tag map at most 720px tall. Print keeps its sizes.
- Home: two columns of section cards instead of three; on hover the cards no longer move, only the shadow appears.
- Dark mode: the Versek accent is the text colour `#DAD5C7` instead of the brighter `#f5f1e8`.
- Share (OG) images: the new olive `#B4BA5C`, the frame in `og-base.png` too; `@brtkcs` in the title bar, section and date above `$ cat <path>`, the title below, `~/werkstatt $ _` and `brtkcs.com` at the bottom.
- Dark mode palette: background `#0F1011`, text `#DAD5C7`, secondary text `#A29D95`, accents olive `#B4BA5C`, rust `#D98468`, purple `#B4A2DC`. Softer on the eyes; every pair stays above 6.5:1 contrast. The PGP block uses the new olive in both themes.
- Code blocks look like continuous-feed paper (leporello): punched edges with perforation, holes on the line pitch; in dark mode only the edges show. They never scroll sideways: long lines wrap inside the block and continue indented. Syntax colours come from the theme palette through CSS classes; a new `render-codeblock.html` sets this for every block, so the site's `markup.highlight` style and `noClasses` no longer affect fenced code. Light code background `#EFEBE2`.

### Fixed

- Home cards: with large text the date overflowed the card; it now drops below the title.
- Headings: a single word longer than the line breaks instead of pushing the page sideways (research pages overflowed on mobile at 115%).
- Dark mode: the research menu underline was dark brown on black.
- Philosophy epigraph showed a second frame inside its box.

## [1.4.0] - 2026-12-13

### Added

- `exampleSite/` with sample content for every section; build it with `hugo server -s exampleSite --themesDir ../..`.
- GitHub Actions workflow that builds the example site with Hugo 0.158.0 and 0.164.0 on every push and pull request.
- Research card on the home page.
- Prose in IBM Plex Sans 17px; titles, code and metadata stay monospace. Versek and research keep their monospace faces.

### Changed

- Minimum Hugo version is 0.158.0 (the templates use `.Site.Language.Locale`); declared in the theme's `hugo.toml`, which now holds only theme-level settings.
- The stylesheet is split into ordered parts under `assets/css/parts/`; the bundle is fingerprinted, so browsers pick up a new version without a hard reload.
- No template carries inline styles or scripts any more, except the theme line in `<head>`. Page-specific rules are scoped under their page wrapper.
- Every fixed colour is named in `assets/css/parts/01-tokens.css`.
- Only an article's title carries the section colour; section headings use the text colour.
- Content column 720px → 660px.
- Mobile home page: shorter hero, wider cards, balanced motto lines.
- Footer aligned with the header.
- Bulleted lists indented like numbered lists, clear of callout borders.
- Menu underline colour is chosen by the menu identifier instead of the translated name, so it works in every language.
- README rewritten in English.

### Fixed

- Dark mode flashed white on every page load in Firefox-based browsers: the theme is now set before the first paint.
- Empty table of contents box on long articles without headings.
- Dark mode: unreadable poem tags, near-invisible section tag fills, glaring info callout borders.
- Light mode: invisible poem line under the home page card and in the menu.
- Source articles used an old section class, so their tags lost their colour.
- List pages showed titles and tags in the prose font.
- Mobile podcast player: the progress bar was about 26px wide.
- Long headings and the motto broke into widely spaced lines.

### Removed

- A second, unused callout system (`data-callout` rules and their colours).
- Site settings copied into the theme's `hugo.toml` (menus, `baseURL`, analytics).

[2.0.1]: https://github.com/brtkcs/brtkcs-theme/releases/tag/v2.0.1
[2.0.0]: https://github.com/brtkcs/brtkcs-theme/releases/tag/v2.0.0
[1.6.0]: https://github.com/brtkcs/brtkcs-theme/releases/tag/v1.6.0
[1.5.0]: https://github.com/brtkcs/brtkcs-theme/releases/tag/v1.5.0
[1.4.0]: https://github.com/brtkcs/brtkcs-theme/releases/tag/v1.4.0
