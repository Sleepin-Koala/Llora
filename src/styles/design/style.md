# UI Design Styles Field Guide

Welcome to your practical handbook for the five themes in `src/styles/design/`.
Instead of only reading definitions, switch between these themes inside **Llora → Settings → Appearance** while reading each section so you can see how changing just a handful of CSS rules completely transforms the same HTML components.

---

## Quick Comparison Matrix

| Design Style | Surface Feel | Shadows | Corners | Core CSS Trick | Biggest Trap |
|---|---|---|---|---|---|
| **Glassmorphism** | Frosted translucent panes | Soft ambient drop + bright thin rim | Soft (`10px–24px`) | `backdrop-filter: blur()` + `rgba()` | Plain solid background behind glass (blur becomes invisible) |
| **Neumorphism (Wood)** | Sculpted carved oak/walnut grain | **Dual** opposing warm light + dark shadows | Rounded (`12px–24px`) | Same wood hue + grain gradients + `+X +Y dark` & `-X -Y light` | Low contrast for text/buttons (accessibility risk) |
| **Flat Design** | Crisp 2D Swiss poster / digital tiles | **None** (`box-shadow: none`) | Geometric (`4px`) | Solid color blocks + bold type hierarchy | Loss of affordance (hard to tell what is clickable) |
| **Cyberpunk HUD** | Glowing tactical sci-fi terminal | Neon colored bloom (`0 0 12px`) | Sharp / chamfered (`2px` / `clip-path`) | High-contrast neon on black + grid/monospace | Visual fatigue if every single element glows loudly |
| **Liquid Glass** | Curved refractive optical droplets | Specular bright edge + gentle float | Pill / organic (`14px–28px`) | `blur()` + `saturate()` + bright `inset` top rim | Busy background text showing through hurts legibility |
| **Y2K / Futurism** | Liquid chrome & glossy aqua gel | Glossy inner rim + soft blue glow | Pill (`14px–999px`) | Metallic gradients + iridescent radial glows | Over-glossing everything washes out hierarchy |
| **Anti-Design** | Loud zine poster / intentional chaos | Heavy double-offset hard ink | Sharp (`0px`) + tilted angles | Clashing saturated blocks + `rotate()` + thick borders | Crossing from bold/expressive into unusable |
| **Hand-Drawn / Sketch** | Dot-grid paper & ink notebook | Hard offset pencil drop | Organic wobbly elliptical radii | Asymmetric 8-value `border-radius` + dashed rules | Looking messy instead of charmingly crafted |
| **Terminal CRT** | Phosphor green CLI monitor | Soft neon glow on active only | Strict square (`0px`) | All monospace + `::before` `> ` prompt + scanlines | Poor readability if green is too dim or saturated |

---

## 1. Glassmorphism

![Glassmorphism visual anatomy](./examples/glassmorphism.svg)

### What It Is & Where It Came From
Glassmorphism treats UI panels like sheets of **frosted acrylic floating over a colorful scene**. Apple popularized early translucent panels in OS X Yosemite / iOS 7, Microsoft formalized it in **Fluent Design (Acrylic)**, and it surged across modern dashboards around 2020.

### The 4 Ingredients (from our `glassmorphism.css`)
1. **Semi-transparent fill**: `background: rgba(255, 255, 255, 0.08)` (low alpha `0.08–0.20` lets background light bleed through).
2. **Backdrop blur**: `backdrop-filter: blur(18px) saturate(150%)` blurs *what sits behind the panel*, not the panel's own text.
3. **Light-catching rim**: `border: 1px solid rgba(255, 255, 255, 0.22)` simulates light hitting the beveled edge of glass.
4. **A colorful backdrop**: Without vibrant gradients or blobs behind it, `backdrop-filter` has nothing to blur and just looks muddy gray!

```css
.glass-panel {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
}
```

### Teacher's Rules & Pitfalls
- **Never skip `-webkit-backdrop-filter`**: WebKit-based engines (like Safari and Tauri's Linux/macOS WebViews) sometimes need the vendor prefix or `saturate()` to look rich.
- **Watch contrast**: Keep text bright (`#f8fafc`) and never let busy high-contrast patterns sit right under tiny text.
- **Web reference**: Wikimedia Commons [`File:Glassmorphism ejemplo.jpg`](https://commons.wikimedia.org/wiki/File:Glassmorphism_ejemplo.jpg) & [`css.glass`](https://css.glass).

---

## 2. Neumorphism (Soft UI)

![Neumorphism visual anatomy](./examples/neumorphism.svg)

### What It Is & Where It Came From
Short for **"New Skeuomorphism"**, Neumorphism (coined around 2019–2020) makes buttons and cards look **pressed out of or carved into the exact same soft clay/plastic surface** as the background.

### The 3 Strict Rules (from our `neumorphism.css`)
1. **Exact background color match**: The card and the page *must* share the same base hex (`#e0e5ec`). If they differ even slightly, the extrusion illusion snaps instantly.
2. **Opposing double `box-shadow`**: Pretend a lamp shines from the **top-left**:
   - Top-left gets a **bright highlight** (`-6px -6px 12px #ffffff`).
   - Bottom-right gets a **soft dark shadow** (`+6px +6px 12px #b8c2d1`).
3. **`inset` for pressed states**: Flipping both shadows to `inset` makes an active nav item or pressed button sink *into* the surface!

```css
.neu-raised {
  background: #e0e5ec;
  box-shadow: 6px 6px 12px #b8c2d1, -6px -6px 12px #ffffff;
}

.neu-pressed {
  background: #e0e5ec;
  box-shadow: inset 4px 4px 8px #b8c2d1, inset -4px -4px 8px #ffffff;
}
```

### Teacher's Rules & Pitfalls
- **Why big apps rarely use pure Neumorphism everywhere**: Because controls lack sharp borders, users with low vision (or cheap monitors) struggle to spot buttons and focus states. Always pair interactive controls with a clear accent color (`#5a67d8`) or icon!
- **Web reference**: Wikimedia Commons [`File:Neumorphism.jpg`](https://commons.wikimedia.org/wiki/File:Neumorphism.jpg) & [`File:Neumorfismus – tlačítka.jpg`](https://commons.wikimedia.org/wiki/File:Neumorfismus_%E2%80%93_tla%C4%8D%C3%ADtka.jpg).

---

## 3. Flat Design

![Flat Design visual anatomy](./examples/flat.svg)

### What It Is & Where It Came From
Flat Design emerged around 2010–2013 as a direct rebellion against **skeuomorphism** (fake leather, glossy glass, stitched wood). Inspired by the 1950s **Swiss Style** and **Bauhaus** ("form follows function"):
- **Microsoft Metro** (Zune HD, Windows Phone 7 in 2010, Windows 8) pioneered "authentically digital" 2D tiles and bold typography.
- **Apple iOS 7** (2013) stripped away faux-3D textures and made flat UI the global default.
- **Google Material Design** (2014, "Flat 2.0") later brought back subtle paper shadows to fix flat UI's biggest usability flaw.

### The Core Recipe (from our `flat.css`)
1. **Zero depth fakeouts**: `box-shadow: none`, no gradients, no `backdrop-filter`.
2. **Solid color blocks**: Distinct surfaces separated purely by value (`#ffffff` vs `#f1f5f9`) and hairline borders (`#e2e8f0`).
3. **Strong focal color & typography**: Active states rely on solid high-contrast fills (like `#2563eb` cobalt blue with `#ffffff` text) instead of glow or bevels.

```css
.flat-active-tab {
  background-color: #2563eb;
  color: #ffffff;
  border-radius: 4px;
  box-shadow: none;
}
```

### Teacher's Rules & Pitfalls
- **The Affordance Trap**: If everything is completely flat, users can't tell a clickable button apart from a plain label! In pure Flat Design, **color contrast + clear padding + hover color shifts** carry 100% of the affordance burden.
- **Web reference**: Wikimedia Commons [`Category:Flat design`](https://commons.wikimedia.org/wiki/Category:Flat_design).

---

## 4. Cyberpunk HUD

![Cyberpunk HUD visual anatomy](./examples/cyberpunk.svg)

### What It Is & Where It Came From
Cyberpunk UI merges **1980s retro-futurism / synthwave** with **high-tech sci-fi HUDs (Heads-Up Displays)** seen in *Blade Runner*, *Ghost in the Shell*, and *Cyberpunk 2077*. Everything looks like diagnostic telemetry running inside a dark tactical visor.

### The 4 Ingredients (from our `cyberpunk.css`)
1. **Deep void canvas**: Near-black `#070712` so neon tubes violently pop.
2. **Dual-neon contrast**: Electric Cyan (`#00f0ff`) for structural borders & headers paired with Hot Magenta (`#ff007f`) for active accents and progress bars.
3. **Bloom glow (`box-shadow` / `text-shadow`)**: Layered outer + `inset` glow (`0 0 12px rgba(0, 240, 255, 0.2)`) makes borders emit light.
4. **Grid + Monospace voice**: Subtle `background-image` grid lines + `"IBM Plex Mono"` give every track title and button technical precision.

```css
.cyber-panel {
  background: #0d1024;
  border: 1px solid #00f0ff;
  box-shadow: 0 0 14px rgba(0, 240, 255, 0.22), inset 0 0 16px rgba(0, 240, 255, 0.06);
  font-family: "IBM Plex Mono", monospace;
}
```

### Teacher's Rules & Pitfalls
- **Restraint makes glow work**: If *every* text row has heavy `text-shadow` neon bloom, reading a 500-song library gives you eye strain in two minutes. Keep heavy glow strictly on headings, borders, and active indicators—keep body text crisp (`#e8fbff`).

---

## 5. Liquid Glass

![Liquid Glass visual anatomy](./examples/liquid-glass.svg)

### What It Is & Where It Came From
Introduced by **Apple across iOS 26 / macOS Tahoe**, **Liquid Glass** pushes beyond static 2020 Glassmorphism. Instead of flat frosted rectangles, floating toolbars and pills behave like **curved optical glass droplets** that refract color and catch bright **specular highlights** along their curved rims.

### How It Differs From Classic Glassmorphism (in `liquid-glass.css`)
| Feature | Glassmorphism | Liquid Glass |
|---|---|---|
| Backdrop vibe | Usually moody dark or vivid mesh | Bright luminous air + pastel refraction |
| Edge treatment | Uniform `1px` thin white border | Strong **top specular highlight** (`inset 0 1.5px 0 rgba(255,255,255,0.95)`) + diagonal sheen gradient |
| Geometry | Rounded cards (`12px–16px`) | Generous **pill & capsule curves** (`20px–999px`) |
| Saturation | Moderate blur (`16px`) | Higher blur + vivid `saturate(185%) brightness(1.06)` so colors bloom inside the glass |

```css
.liquid-pill {
  background: linear-gradient(135deg, rgba(255,255,255,0.65), rgba(255,255,255,0.34));
  backdrop-filter: blur(22px) saturate(185%);
  -webkit-backdrop-filter: blur(22px) saturate(185%);
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 20px;
  box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.95), 0 10px 26px rgba(15, 23, 42, 0.09);
}
```

### Teacher's Rules & Pitfalls
- **True refraction vs. CSS approximation**: Native iOS 26 renders real shader refraction (bending pixels around capsule edges) and reacts to gyroscope tilt. On the web/Tauri, combining **high `saturate()` + diagonal surface sheen + strong bright `inset` top highlight + soft drop shadow** gets remarkably close!
- **Legibility check**: On light glass, keep text dark slate (`#0f172a`), never medium gray, so lyrics and track titles remain effortless to read.

---

## 6. Y2K / Futurism

### What It Is & Where It Came From
Born around **1997–2003** (early iMac G3, Windows Media Player skins, PlayStation 2, Sony Walkman chrome), **Y2K Futurism** celebrates optimistic turn-of-the-millennium hardware: liquid silver chrome, translucent candy/aqua gel buttons, iridescent sky blues, and pill shapes.

### The 3 Ingredients (from our `y2k.css`)
1. **Iridescent backdrop**: Layered soft radial glows (pink, cyan, lavender) over silver-blue.
2. **Glossy gel pills**: `border-radius: 999px` with multi-stop vertical gradients + bright `inset 0 2px 3px rgba(255,255,255,0.75)` top sheen.
3. **Brushed metallic panes**: Semi-translucent silver gradients with light-catching white borders.

```css
.y2k-pill {
  background: linear-gradient(180deg, #74c0ff 0%, #1f74ff 52%, #0052d4 100%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 999px;
  box-shadow: 0 4px 12px rgba(29, 111, 255, 0.4), inset 0 2px 3px rgba(255, 255, 255, 0.75);
}
```

---

## 7. Anti-Design

### What It Is & Where It Came From
**Anti-Design** deliberately breaks polite "clean UI" rules — inspired by punk zines, Swiss-radical posters, and early experimental web art. It uses **clashing colors, heavy black ink, tilted angles, and layered offset shadows** to create unforgettable visual energy while keeping navigation clear.

### The 3 Ingredients (from our `anti-design.css`)
1. **Fearless color tension**: Acid yellow (`#fff56d`), hot pink (`#ff5fa2`), electric cobalt (`#1d35ff`), and mint hover (`#7cf7d4`) anchored by raw black (`#0e0e0e`).
2. **Double hard-offset shadows**: `box-shadow: 6px 6px 0 #0e0e0e, 10px 10px 0 #1d35ff` — zero blur, pure graphic punch.
3. **Controlled tilt**: Tiny `transform: rotate(-1.2deg)` on active tabs and headings breaks the rigid grid without breaking usability.

```css
.anti-card {
  border: 3px solid #0e0e0e;
  background: #ffffff;
  box-shadow: 6px 6px 0 #0e0e0e, 10px 10px 0 #1d35ff;
}
```

---

## 8. Hand-Drawn / Sketch

### What It Is & Where It Came From
Inspired by **dot-grid notebooks, Excalidraw, and indie zine doodles**, Sketch UI swaps sterile digital precision for warm human craft: cream paper, imperfect ink strokes, wavy underlines, and highlighter marker highlights.

### The 3 Ingredients (from our `sketch.css`)
1. **8-value asymmetric `border-radius`**: CSS lets you set horizontal / vertical radii separately (`255px 15px 225px 15px / 15px 225px 15px 255px`), making straight borders subtly wobble like a hand-drawn box!
2. **Warm paper + dot grid**: `#faf6eb` background with faint `radial-gradient` dots (`22px` spacing).
3. **Highlighter accent**: Pale yellow marker fill (`#fff0a6`) for active nav items and hover states.

```css
.sketch-box {
  background: #fffdf7;
  border: 2px solid #2c2a26;
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  box-shadow: 3px 4px 0 rgba(44, 42, 38, 0.85);
}
```

---

## 9. Terminal CRT

### What It Is & Where It Came From
Channeling **classic phosphor-green CRT monitors (VT100, Linux TTYs, early hacking tools)**, Terminal strips UI down to crisp monospace text, square boxes, scanlines, and command-prompt markers.

### The 3 Ingredients (from our `terminal.css`)
1. **Monospace everywhere**: Setting both `--font-sans` and `--font-mono` to `"IBM Plex Mono"` gives total vertical alignment.
2. **Subtle scanlines**: A `repeating-linear-gradient` with 1px translucent green bands every 3px evokes glass CRT tubes without ruining contrast.
3. **Prompt markers & inverted active rows**: `::before { content: "> "; }` on the active nav link with inverted green background / obsidian text.

```css
.terminal-active {
  background-color: #39ff6a;
  color: #050a06;
  font-weight: 600;
}
.terminal-active::before {
  content: "> ";
}
```

---

## Student Exercise: Try Tweaking One Yourself!
Open any CSS file in `src/styles/design/` and experiment with **just one property**:
1. In `glassmorphism.css`, lower `blur(18px)` to `blur(2px)` — notice how readable text instantly gets noisy!
2. In `neumorphism.css`, change `--color-surface` from `#e0e5ec` to `#ffffff` — watch the 3D "extruded" illusion disappear immediately.
3. In `flat.css`, compare clicking a tab with `box-shadow: none` vs `retro` in `theme.css` (`inset` 3D bevels) — feel how depth changes affordance!
