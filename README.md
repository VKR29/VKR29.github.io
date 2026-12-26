# VKR29.github.io

Personal site of Vardhan Kumar Ray. Plain HTML and CSS: no build step and nothing to install.

## Publish on GitHub Pages

1. Create a public repository named exactly `VKR29.github.io`.
2. Copy the contents of this folder into it, including the hidden `.nojekyll` file.
3. Push to `main`.
4. In the repository, open Settings > Pages and set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
5. The site appears at https://VKR29.github.io within a minute or two.

## Files

```
index.html                 home: about, now and upcoming
research.html              research and projects
teaching.html              notes, then teaching
writing.html               LessWrong posts, grouped by series
talks.html                 talks and presentations
extra.html                 hobbies and reading (in progress)
tools/index.html           list of browser tools
tools/truth-table/         truth table tool
404.html                   page-not-found
assets/style.css           all styling; colours are the variables at the top
assets/site.js             dark mode, contents boxes, maths rendering
assets/fonts/              Libertinus Serif and Sans (self-hosted)
assets/katex/              KaTeX (self-hosted)
```

The site makes no requests to other servers, so it works offline and sets no cookies.

## Editing

- The header and footer are repeated in every page. To add a page to the menu, add a link to the `<nav>` block in each file.
- Maths: write `$...$` for inline and `$$...$$` for display anywhere in a page. KaTeX renders it on load.
- Every entry on Research, Teaching and Talks has the same shape. Copy one and edit it:

```html
<li class="entry"><div class="when">2027</div><div class="body"><span class="t">Title</span><p class="run">Summary.</p></div></li>
```

- To add links to an entry, put `<p class="res"><a href="...">PDF</a></p>` after the summary.
- Series: copy an `<li>` inside a `<div class="series">` in `writing.html`.
- Change the "Last updated" date in the footer when a page changes.
- Contents boxes build themselves from the section headings.

## Adding a tool

Make a folder under `tools/`, copy `tools/truth-table/index.html` as a starting point, and add a card to `tools/index.html` with `preview-light.png` and `preview-dark.png`. For a larger tool, use its own repository with Pages turned on: a repository named `hex` is served at `https://VKR29.github.io/hex/`.
