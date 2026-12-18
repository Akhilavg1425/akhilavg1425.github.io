# akhilavg1425.github.io

Source for my portfolio: **[akhilavg1425.github.io](https://akhilavg1425.github.io)**

Built with HTML, CSS, Bootstrap 5 and Leaflet. The Project Atlas pins each project to the place it studies; clicking a pin or a card opens a live preview of the project.

## Structure

```
index.html          page content, project cards and preview templates
css/style.css       burgundy theme (colors at the top, in :root)
js/main.js          navbar, scroll reveal, stats, previews, Project Atlas
img/                project thumbnails (800 × 500 JPG), contours, favicon
files/              CV (PDF)
```

## Adding a project

1. Add an 800 × 500 JPG to `img/`.
2. Copy one `<article class="card map-card">` block and its matching `<template id="details-...">` in `index.html`, and give both the same key.
3. To pin it on the Project Atlas, add `{"key", "lat", "lng", "title", "place"}` to the `atlasData` JSON near the atlas section.
