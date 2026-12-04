# inach_assets

Custom code for the INACH Webflow site (inach.webflow.io). Served through jsDelivr.

## Structure

- `src/css/inach.css`: all custom CSS. It used to live in the site's head code.
- `src/js/*.js`: one file per feature, bundled in filename order.
  - `00-core.js` defines `inachGsap()`, which waits for Webflow's own GSAP before running modules that need it. Those modules are the `3x-` files.
- `dist/`: the minified bundle, built with `./build.sh` and committed so jsDelivr can serve it.

## Loading in Webflow

Site settings, Custom code, **Head**:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/WESSELKRAMER/inach_assets@v1.0.0/dist/inach.min.css">
```

Site settings, Custom code, **Footer**:

```html
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/gh/WESSELKRAMER/inach_assets@v1.0.0/dist/inach.min.js"></script>
```

GSAP, ScrollTrigger and SplitText come from Webflow's built-in GSAP integration (Site settings, GSAP). They are not loaded here.

## Releasing a change

1. Edit the files in `src/`, then run `./build.sh`.
2. Commit, then tag a new version (e.g. `git tag v1.0.1 && git push --tags`).
3. Change the version in both Webflow URLs and publish.
