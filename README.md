# dmonskull.github.io

landing page that shows the repos pinned on my github profile. only my own repos show up, pins of other peoples repos are skipped.

- `index.html` is the whole page
- `.github/workflows/pages.yml` grabs the current pins with `.github/pinned.graphql` and deploys the site on every push and once a day
- pin or unpin something on github and the page catches up by the next daily run (or run the workflow from the actions tab)

## setup

1. repo settings > pages > source: **github actions**
2. push to `main`

the page also carries a built in copy of the pins, so it still works if the fetch ever fails or you open `index.html` straight from disk.
