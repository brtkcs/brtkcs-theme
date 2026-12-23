# brtkcs Hugo theme

![The example site: a source post with its summary box, code and table of contents](https://raw.githubusercontent.com/brtkcs/brtkcs-theme/main/images/screenshot.png)

**Demo:** [brtkcs.github.io/brtkcs-theme](https://brtkcs.github.io/brtkcs-theme/), the example site, which is also the getting-started guide.

The theme of [brtkcs.com](https://brtkcs.com): a terminal-flavoured personal site for essays, poems, research notes, technical posts and a podcast. Monospace for the "machine" parts (titles, code, metadata), IBM Plex Sans for reading, a warm palette with one colour per section, light and dark mode, and a static Hungarian, English and German interface.

It is built for one site first. Others are welcome to use it; everything brtkcs.com adds on top lives in its own site folder, see [Customising](#customising).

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
- **No external requests by default:** fonts are served locally; the theme adds no analytics and no third-party scripts. The only exception is an optional YouTube (`youtube-nocookie.com`) or Vimeo embed on a podcast episode. Your host may still inject its own: Cloudflare's bot protection, for example, adds a script and a cookie to every HTML page.

## Requirements

- Hugo **0.158.0** or newer (standard edition is enough; extended is not needed). CI builds the example site with 0.158.0 and 0.164.0.
- Optional: [Pagefind](https://pagefind.app/) for the `grep` search.

## Quick start

```bash
cd your-site
git submodule add https://github.com/brtkcs/brtkcs-theme themes/brtkcs
```

Copy `themes/brtkcs/exampleSite/hugo.toml` as a starting point for your own `hugo.toml`.

To see the theme with sample content, run from the theme folder:

```bash
hugo server -s exampleSite --themesDir ../..
```

Update the theme later with:

```bash
git submodule update --remote themes/brtkcs
```

### As a Hugo module

Instead of the submodule, the theme can come as a Hugo module (this needs Go installed). From version 2 the module path ends in `/v2`:

```bash
hugo mod init github.com/user/site
```

```toml
[module]
  [[module.imports]]
    path = "github.com/brtkcs/brtkcs-theme/v2"
```

Update it with `hugo mod get -u`.

## Fonts

The fonts ship with the theme and are served from your own site; nothing is loaded from a font CDN. The theme loads `/css/fonts.css` and preloads some of the files below.

`static/fonts/` (IBM Plex from [Fontsource](https://fontsource.org/), latin and latin-ext subsets; JetBrains Mono):

```
ibm-plex-mono-latin-{400,500,600}-normal.woff2
ibm-plex-mono-latin-ext-{400,500,600}-normal.woff2
ibm-plex-sans-latin-{400,600}-normal.woff2
ibm-plex-sans-latin-400-italic.woff2
ibm-plex-sans-latin-ext-{400,600}-normal.woff2
ibm-plex-sans-latin-ext-400-italic.woff2
jetbrains-mono-{400,700}.woff2
```

`static/css/fonts.css` declares the families `IBM Plex Mono`, `IBM Plex Sans` and `JetBrains Mono` (the research section) with `@font-face` rules for these files. `assets/fonts/` holds two IBM Plex Mono `.ttf` files for the OG images.

All fonts are under the SIL Open Font License 1.1: `static/fonts/OFL-IBMPlex.txt` and `static/fonts/OFL-JetBrainsMono.txt` (published with the fonts), `assets/fonts/OFL.txt` beside the `.ttf` files. To use other fonts, put your own `static/css/fonts.css` and files in your site; the site's `static/` wins over the theme's.

## Configuration

`exampleSite/hugo.toml` is a complete, commented example. The parts the theme reads:

```toml
theme = "brtkcs"

[params]
  description = "Site description, also the default meta description"
  author = "user"   # footer ©, "@user" on the OG images; optional

  # the header logo "~/<name>" and an optional small line under it;
  # name defaults to the site title in lower case as a path ("My Blog" -> "my-blog")
  [params.logo]
    name = "user"
    subtitle = "notes"

  # footer content licence; without a name the footer shows none, without a url it is plain text
  [params.license]
    name = "CC BY 4.0"
    url = "https://creativecommons.org/licenses/by/4.0/"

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
    # optional: while there is no episode, the "Coming soon" box lists another show;
    # data is a file in your data/ folder with a list of {url, title}
    [params.podcast.meanwhile]
      name = "Other show"
      url = "https://example.org/"
      data = "othershow"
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

The theme knows five section types: `source`, `podcast`, `filozofia` (philosophy), `versek` (poems) and `research`. The type picks the layout, the colour and the slot on the home page. A folder named after a type needs nothing; any other folder gets its type from a `[[cascade]]` in `hugo.toml` (the example site does this for `philosophy/` and `poems/`):

```toml
[[cascade]]
  type = "versek"
  [cascade.target]
    path = "/poems{,/**}"   # the section page and everything below it
```

The menu `identifier` of that section is the type too (`identifier = "versek"`, `pageRef = "/poems"`). The header path, the `$_` panel's `ls`/`cd` and the grep section filter show the folder name.

Every content type takes `title`, `date`, `tags` and an ASCII `slug` (a-z, 0-9, hyphens).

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

**Philosophy** (type `filozofia`)

```yaml
subtitle: "Subtitle"
epigraph:
  text: "A quotation"
  author: "Its author"
references:
  - "Reference one"
```

**Poems** (type `versek`)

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

**About** (`content/about/_index.md`) has its own layout. When it exists in any language, the footer links to it with the `menu_about` label.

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

## Customising

Hugo merges your site's folders over the theme's, so a file with the same path in your site replaces the theme's. brtkcs.com uses exactly this for everything that is its own.

- **Motto:** set `home_motto` and `home_tagline` (may hold HTML) in your site's `i18n/<lang>.yaml`; the home page shows them at the top. Without `home_motto` nothing is shown.
- **Hero:** replace the whole block with your own `layouts/partials/hero.html`.
- **Strings:** any key of the theme's `i18n/` files can be overridden in your site's `i18n/`, e.g. `back_home` (the 404 link) or `menu_about`.
- **About extras:** a `layouts/partials/certs-gallery.html` in your site is rendered below the About text (brtkcs.com uses it for its certificate gallery).
- **Stylesheet parts:** your `assets/css/parts/NN-*.css` files join the theme's and are concatenated together in file-name order; the same name replaces a theme part.
- **OG image frame:** your own `assets/images/og-base.png` (1200×630) replaces the theme's; the texts are drawn on top in the theme's colours.

Still fixed in the theme: the five section types (see [Content](#content)) and the colours in `01-tokens.css`.

## Licence

The theme's code is under the MIT licence (`LICENSE`); the bundled fonts are under the SIL Open Font License 1.1 (see [Fonts](#fonts)). The footer's content licence (`params.license`) is your site's.
