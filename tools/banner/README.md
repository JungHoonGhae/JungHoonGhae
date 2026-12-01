# Profile banner

`banner.html` is the card, `remodule.svg` the ReModule logo, `avatar.jpg` the profile photo.
`render.cjs` renders a 4-second loop for each GitHub theme to `assets/banner-light.gif` and `assets/banner-dark.gif`.

```sh
NODE_PATH="$(npm root -g)" node tools/banner/render.cjs
```

Needs Playwright with Chromium and ffmpeg.
