# patelviren.com

Personal portfolio of Viren Patel — frontend developer from Navsari, India.

Built with **React + Vite**, **GSAP ScrollTrigger** and **Lenis** smooth scroll, with 3D by **Three.js** (React Three Fiber), live product demos by **Remotion** and a showreel rendered with **HyperFrames**.

## Graphics

- **3D hero** (`src/three/HeroScene.jsx`): glass, gold and chrome shapes behind the photo that follow the mouse and fly apart on scroll. Loads after the page is interactive, pauses off screen, uses lighter materials on phones, and is skipped for "reduce motion" or without WebGL.
- **Remotion demos** (`src/remotion/`): the OneVault and Chocoza cards play animated product demos live in the page with `@remotion/player`, only while on screen.
- **HyperFrames showreel** (`video/showreel/`): an HTML + GSAP composition rendered to `public/videos/`. To change it, edit `video/showreel/index.html`, then:

  ```bash
  cd video/showreel
  npm run check       # lint, layout and contrast checks
  npm run render      # renders out/showreel.mp4 (needs FFmpeg + Chrome)
  cd ../..
  ffmpeg -y -i video/showreel/out/showreel.mp4 -vf scale=1280:-2 -c:v libx264 -crf 26 -pix_fmt yuv420p -an -movflags +faststart public/videos/showreel-720.mp4
  ffmpeg -y -i video/showreel/out/showreel.mp4 -vf scale=1280:-2 -c:v libvpx-vp9 -crf 38 -b:v 0 -an public/videos/showreel-720.webm
  ffmpeg -y -ss 1.2 -i video/showreel/out/showreel.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 4 public/videos/showreel-poster.jpg
  ```

Remotion is free for individuals and companies of up to 3 people; larger companies need a [company license](https://www.remotion.dev/license).

## Scroll effects

- Preloader counter with panel wipe and split-letter headline reveal
- Hero that pins, splits its headline apart, blurs and zooms out into a card as you scroll; mouse-parallax orb
- Giant marquee rows driven by scroll, skewing with scroll speed
- About statement revealed word by word
- Showreel card that tips flat from a 3D angle as it scrolls in
- Selected Work as a pinned horizontal gallery with clip-path reveals; demo cards tilt in 3D towards the mouse
- Service cards that swing up in 3D, stack and recede
- Tech-stack tiles on a 3D ring that spins with scroll
- Journey timeline that draws itself and lights up each milestone
- Contact headline that fills with color, magnetic buttons, custom cursor, scroll progress bar, hide-on-scroll nav
- Everything turns off for visitors with "reduce motion" enabled

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

Deploy on Vercel: import this repo, framework preset **Vite**, no extra settings.
