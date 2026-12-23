---
title: "About"
---

This is the demo of the **brtkcs** Hugo theme, and this page is its getting-started guide. The other pages show one section each and explain their own fields. On your own site, `content/about/_index.md` is the place for an introduction of the person or project behind it.

## 1. Add the theme

You need Hugo 0.158.0 or newer; the standard edition is enough. In your site folder:

```bash
git submodule add https://github.com/brtkcs/brtkcs-theme themes/brtkcs
```

Copy `themes/brtkcs/exampleSite/hugo.toml` to your site as a starting point. It is commented and sets everything this demo uses.

## 2. Set the basics

In `hugo.toml`, under `[params]`:

- `description`: the site description and default meta description;
- `author`: the name in the footer;
- `[params.logo]`: the `~/name` in the header and an optional small line under it;
- `[params.license]`: the content licence in the footer;
- `[params.social]`: the footer icons.

## 3. Create the sections

The theme knows five section types: `source` (technical posts), `podcast`, `filozofia` (essays), `versek` (poems) and `research`. A folder named after a type needs nothing. Any other name gets its type from a `[[cascade]]` block; this demo uses `philosophy/` and `poems/`:

```toml
[[cascade]]
  type = "versek"
  [cascade.target]
    path = "/poems{,/**}"
```

Add each section to the menu with the type as `identifier`, so it gets its colour:

```toml
[[menu.main]]
  identifier = "versek"
  pageRef = "/poems"
  weight = 4
```

## 4. Write

Each section's example post shows its fields: open one in the menu and compare the page with its Markdown file in `exampleSite/content/`.

## 5. Build with search

The `$_` button in the header (or the `/` key) opens a small terminal. `ls` lists the sections, `cd` moves between them, `grep` searches the whole site, and `help` lists the rest. The search needs a [Pagefind](https://pagefind.app/) index, built after Hugo:

```bash
hugo
pagefind --site public
```

Without the index the panel still lists and moves; only `grep` finds nothing.

## 6. Make it yours

A file with the same path in your site replaces the theme's. The usual ones:

- `i18n/<lang>.yaml` with `home_motto` and `home_tagline`: the line at the top of the home page;
- `layouts/partials/hero.html`: your own home page header instead;
- `assets/css/parts/NN-name.css`: extra styles, added in file-name order;
- `static/css/fonts.css` and `static/fonts/`: other fonts.

The [README](https://github.com/brtkcs/brtkcs-theme#readme) lists every option.
