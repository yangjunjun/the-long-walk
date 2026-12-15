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

## Viewing modes

Open the clock menu for wallpaper mode, focus sessions, power saving and offline status. **W** hides controls, captions and the pointer within this page. Tap the scene or press **Esc** to exit. Wallpaper mode caps rendering at 30 fps.

Choose 25, 45 or 60 minutes. The focus timer keeps counting in the background and pauses with the walker. Sound and movement taper off in the last five seconds. Press Space to continue after completion. Reloading ends the session.

Wait for “已可离线使用” before disconnecting. Install from the app button when available or the browser menu. Close all app windows to activate a pending update. The production build generates a versioned service worker for HTTPS or localhost.

## Development

Use Node.js 24 and pnpm 12.4.2. Run `pnpm install --frozen-lockfile`, then `pnpm run dev`. Run `pnpm run build` to type-check and build, then `pnpm run preview` to view the result.

The animation uses TypeScript, Canvas 2D and Vite. The main loop coordinates the walker, scene effects, sound mixer and controls. All media lives in public/. Pushes to main publish dist/ through GitHub Actions with the Pages source set to GitHub Actions.
