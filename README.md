# dmonskull.github.io

my landing page. dark background with a slow violet glow and some orbits drifting around it, my name up top and the repos i have pinned on github along the bottom. only my own repos show up, pins of other peoples repos are skipped.

- `index.html` and `style.css` are the page
- `background.js` draws the glow and orbits with webgl. no webgl or no js and you get a still version of the glow
- `pinned.js` builds the pinned cards from `pinned.json`
- `tools/update_pinned.py` writes `pinned.json` from whatever is pinned on my profile (needs the `gh` cli signed in)
- `tools/serve.py` serves the folder at http://localhost:4321 and refreshes the pins on reload

## deploying

`.github/workflows/pages.yml` runs `tools/update_pinned.py` and deploys the site on every push, once a day and from the actions tab. so pin or unpin something on github and the page catches up by the next daily run. if the fetch ever fails it just uses the `pinned.json` thats committed.

repo settings > pages > source has to be **github actions**.

## running it locally

```
python3 tools/serve.py
```
