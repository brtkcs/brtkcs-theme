---
title: "Example episode"
slug: "example-episode"
date: 2026-12-01
audioFile: "example-episode.mp3"
srtFile: "example-episode.srt"
duration: "0:10"
description: "A ten-second tone that shows the player, the transcript and the feed. The audio is generated and free to reuse."
showNotes: |
  - Player and transcript: the `audioFile` and `srtFile` fields.
  - Links to other episodes: `[[Episode title]]`, as in Obsidian.
tags: ["podcast", "example"]
---

An episode is a Markdown file in the podcast section with an audio file beside it. The player above plays it, and the transcript below the text follows along. This page uses these fields:

```yaml
audioFile: "example-episode.mp3"   # in static/audio/
srtFile: "example-episode.srt"     # in static/audio/, optional
duration: "0:10"
description: "Shown under the title and in the feed."
showNotes: |
  - Shown below the text as a list.
```

A bare file name is enough: the theme looks for it in `static/audio/`. A full path or a URL also works, for example when the audio is hosted elsewhere. Keep file names ASCII; Apple Podcasts rejects accented addresses.

The section has its own feed at `podcast/index.xml`, with the show details from `[params.podcast]` in `hugo.toml`. Optional fields: `image` for an episode cover, `youtube` or `vimeo` for a video beside or instead of the audio.
