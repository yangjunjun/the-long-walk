# The Long Walk · 孤行

[Watch](https://yangjunjun.github.io/the-long-walk/) · [中文](README.md)

A solitary walker in white crosses ten landscapes, from a dust-filled temple to the edge of a glacier.

![Temple](public/scenes/temple.webp)

Move the pointer to the bottom of the screen or tap there to reveal the controls. Hover over the scene button to browse thumbnails. Use **Space** to pause movement, **N** to advance, **M** to toggle sound and **F** for fullscreen. Music starts automatically when allowed. If autoplay is blocked, click the scene to start playback.

## Development

Use Node.js 24 and pnpm 12.4.2. Run `pnpm install --frozen-lockfile`, then `pnpm run dev`. Run `pnpm run build` to type-check and build, then `pnpm run preview` to view the result.

The V24 animation uses TypeScript, Canvas 2D and Vite. The main loop coordinates the walker, scene effects, sound mixer and controls. All media lives in public/. Pushes to main publish dist/ through GitHub Actions with the Pages source set to GitHub Actions.
