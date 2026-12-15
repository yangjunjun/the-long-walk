# The Long Walk · 孤行

[Watch](https://yangjunjun.github.io/the-long-walk/) · [中文](README.md)

## Design principle

> Keep the world vast, the walker tiny, and the controls unobtrusive.

A solitary walker in white crosses sixteen landscapes, from a dust-filled temple to a wheat field at dawn.

![Temple](public/scenes/temple.webp)

Move the pointer to the bottom of the screen or tap there to reveal the controls. Hover over the scene button to browse thumbnails. Use **Space** to pause movement, **N** to advance, **M** to toggle sound and **F** for fullscreen. Music starts automatically when allowed. If autoplay is blocked, click the scene to start playback.

Endless Journey (**J** or ∞) is on by default. Every four minutes of active viewing, the scene and ambient audio blend into the next landscape over eight seconds. Pausing or hiding the tab stops the timer. Manual changes restart it. **S** saves a clean PNG up to 3840 pixels on its longest side. Scene, speed, volume, music and journey mode are saved locally.

A single line of Chinese prose fades in after each scene change and disappears after about eight seconds. Press **T** or use the checkbox in the scene picker to toggle it. Your preference is saved locally. Captures stay text-free.

## Sound

Open the mixer beside the music note to adjust music, ambience and footsteps independently. Levels are saved locally. **M** toggles all sound without changing the mix. Set music to zero for ambience and footsteps alone.

The sixteen scenes share the original score with different instrumental colors and rhythms. Footfalls follow the walker's gait across eight surfaces, with shorter reflections outdoors. Pausing movement leaves music and ambience playing. Web Audio synthesizes these layers and occasional distant sounds locally. The original tracks remain available without Web Audio.

## Development

Use Node.js 24 and pnpm 12.4.2. Run `pnpm install --frozen-lockfile`, then `pnpm run dev`. Run `pnpm run build` to type-check and build, then `pnpm run preview` to view the result.

The animation uses TypeScript, Canvas 2D and Vite. The main loop coordinates the walker, scene effects, sound mixer and controls. All media lives in public/. Pushes to main publish dist/ through GitHub Actions with the Pages source set to GitHub Actions.
