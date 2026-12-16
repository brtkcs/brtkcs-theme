# brtkcs Hugo theme

The theme of [brtkcs.com](https://brtkcs.com): a terminal-flavoured personal site for essays, poems, research notes, technical posts and a podcast. Monospace for the "machine" parts (titles, code, metadata), IBM Plex Sans for reading, a warm palette with one colour per section, light and dark mode, and a static Hungarian, English and German interface.

It is built for one site first. Others are welcome to use it; see [What is tied to brtkcs.com](#what-is-tied-to-brtkcscom) before you do.

## Features

- **Sections with their own colour and layout:** sources (technical posts), podcast, philosophy, poems and research.
- **Light and dark mode:** a toggle in the header, remembered in `localStorage`; light by default. The theme is set before the first paint, so pages do not flash on load.
- **Multilingual:** Hugo multilingual with `hu`, `en` and `de` interface strings (`i18n/`). The language switcher only shows languages a page actually exists in.
- **`$_` panel:** one header button (or the `/` key) opens a terminal-style panel: an `ls` of the sections, and a `grep` full-text search powered by [Pagefind](https://pagefind.app/).
- **Callouts:** Obsidian and GitHub alert syntax (`> [!note]`, `> [!summary]`, …) rendered as coloured boxes.
- **Table of contents:** beside long articles (over 400 words, with `##` or `###` headings), highlighting the section in view.
- **Tag map:** the tags page has a cloud and a map view; articles show a small map of their own tags at the bottom.
- **Podcast:** audio player, episode cover, timestamped transcript from an `.srt` file that follows playback, and an Apple Podcasts compatible RSS feed.
- **OG images:** a terminal-style card generated at build time for every page; a page `image` or the podcast cover replaces it.
- **Print stylesheet:** articles print as `cat article.md`, with the source URL at the end.
- **No external requests by default:** fonts are served locally; no analytics, no third-party scripts. The only exception is an optional YouTube (`youtube-nocookie.com`) or Vimeo embed on a podcast episode.

## Requirements

- Hugo **0.158.0** or newer (standard edition is enough; extended is not needed). CI builds the example site with 0.158.0 and 0.164.0.
- Optional: [Pagefind](https://pagefind.app/) for the `grep` search.

## Quick start

```bash
cd your-site
git submodule add https://github.com/brtkcs/brtkcs-theme themes/brtkcs
```

Copy `themes/brtkcs/exampleSite/hugo.toml` as a starting point for your own `hugo.toml`, then add the fonts (below).

To see the theme with sample content, run from the theme folder:

```bash
hugo server -s exampleSite --themesDir ../..
```

Update the theme later with:

```bash
git submodule update --remote themes/brtkcs
```

## Fonts

The fonts are not part of the theme; they live in your site's `static/` folder. The theme loads `/css/fonts.css` and preloads some of the files below. Without them the browser falls back to system fonts.

`static/fonts/` (IBM Plex from [Fontsource](https://fontsource.org/), latin and latin-ext subsets):

```
ibm-plex-mono-latin-{400,500,600}-normal.woff2
ibm-plex-mono-latin-ext-{400,500,600}-normal.woff2
ibm-plex-sans-latin-{400,600}-normal.woff2
ibm-plex-sans-latin-400-italic.woff2
ibm-plex-sans-latin-ext-{400,600}-normal.woff2
ibm-plex-sans-latin-ext-400-italic.woff2
jetbrains-mono-{400,700}.woff2
```

`static/css/fonts.css` declares the families `IBM Plex Mono`, `IBM Plex Sans` and `JetBrains Mono` (the research section) with `@font-face` rules for these files.

## Configuration

`exampleSite/hugo.toml` is a complete, commented example. The parts the theme reads:

```toml
theme = "brtkcs"

[params]
  description = "Site description, also the default meta description"
  author = "user"

  # footer icons; leave out any you do not use
  [params.social]
    github = "https://github.com/user"
    bluesky = "https://bsky.app/profile/example.org"
    instagram = "https://instagram.com/user"
    mastodon = "https://mastodon.social/@user"

  # podcast feed at /podcast/index.xml
  [params.podcast]
    title = "Show title"
    description = "Show description"
    author = "user"
    email = "podcast@example.org"
    image = "/images/cover.png"   # 1400–3000 px square, PNG or JPG, no transparency
    explicit = false
    [[params.podcast.categories]]
      text = "Technology"

# Menu entries by identifier. The label comes from the i18n key menu_<identifier>
# (fallback: name), and the identifier picks the section colour.
[menu]
  [[menu.main]]
    identifier = "source"
    pageRef = "/source"
    weight = 1
```

Set `hardWraps = true` under `[markup.goldmark.renderer]` if you publish poems, so their line breaks are kept. The example site also shows `[permalinks]`, `[outputs]` and the table-of-contents levels.

### Search

The `grep` search needs a Pagefind index next to the built site. Run it after every Hugo build:

```bash
hugo
pagefind --site public
```

Without the index the `$_` panel still lists the sections; only the search is unavailable.

## Content

Section folder names are fixed by the theme's layouts: `source`, `podcast`, `filozofia`, `versek`, `research`. Every content type takes `title`, `date`, `tags` and an ASCII `slug` (a-z, 0-9, hyphens).

**Sources** (`content/source/`)

```yaml
summary: "Short summary, shown in a box above the text"
callout: "One closing sentence below the text"
```

**Research** (`content/research/`): same fields as sources; the body is usually a series of callouts:

```markdown
> [!summary] **Summary**
>
> The main point.
```

**Philosophy** (`content/filozofia/`)

```yaml
subtitle: "Subtitle"
epigraph:
  text: "A quotation"
  author: "Its author"
references:
  - "Reference one"
```

**Poems** (`content/versek/`)

```yaml
note: "Optional note below the poem"
```

**Podcast** (`content/podcast/`)

```yaml
audioFile: "episode-001.mp3"   # static/audio/
srtFile: "episode-001.srt"     # static/audio/, optional transcript
image: "episode-001.png"       # static/images/, optional cover
duration: "45:32"
description: "Episode description"
showNotes: "Links and sources"
youtube: "VIDEO_ID"            # optional video instead of or beside the audio
vimeo: "VIDEO_ID"              # optional
```

A bare file name is enough for `audioFile`, `srtFile` and `image`; a full path (`/audio/x.mp3`) or a URL also works. Keep audio file names and slugs ASCII: Apple Podcasts rejects accented URLs.

**About** (`content/about/_index.md`) and the **manifesto** (`content/werkstatt/_index.md` with `layout: "werkstatt"`) have their own layouts.

## Languages

- A translation sits next to the original with the language code in the file name: `post.md`, `post.en.md`, `post.de.md`.
- The default language lives at the root (`/filozofia/post/`), the others under a prefix (`/en/filozofia/post/`).
- Interface strings come from `i18n/{hu,en,de}.yaml` at build time.
- In templates, `partial "lang-url.html" "/about/"` returns the page in the current language when it exists, otherwise the given path.

## Theme structure

```
assets/css/parts/NN-*.css   stylesheet parts, concatenated in file-name order (the number is the cascade order)
assets/css/parts/01-tokens.css   all colours: theme colours and named fixed colours
assets/js/                  scripts, each loaded where it is used
layouts/                    templates; _default/_markup/render-blockquote.html renders callouts
i18n/                       interface strings
exampleSite/                sample site, also built by CI
```

## Colours

| Section | Light | Dark |
|---|---|---|
| Sources | olive `#848B23` | `#B4BA5C` |
| Podcast | rust `#A8361B` | `#D98468` |
| Philosophy | purple `#31185A` | `#B4A2DC` |
| Poems | beige `#D7D4CD` | text colour `#DAD5C7` |
| Research | dark brown `#433C22` | secondary text `#A29D95` |

Background: `#FAF8F4` light, `#0F1011` dark. Text: `#191202` light, `#DAD5C7` dark; secondary text `#A29D95` dark. Every colour is defined in `assets/css/parts/01-tokens.css`.

## What is tied to brtkcs.com

These are fixed in the theme today and cannot be changed from the site config:

- the header logo reads `~/brtkcs`
- the podcast "coming soon" box links to the Tinnitus Napló podcast
- the About page always renders the certificate gallery (from `data/certs.yaml`), with empty headings when there is no data
- the home page motto and the manifesto text are in the theme's `i18n` files
- the footer shows a `CC BY-NC-SA 4.0` content licence
- there is no `menu_about` translation, so an About menu entry needs a `name`

## Licence

The theme's code is under the MIT licence (`LICENSE`). The content licence in the footer applies to brtkcs.com, not to the theme.
