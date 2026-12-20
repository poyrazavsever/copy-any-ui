# Backgrounds

A background sets the mood of a section without asking for attention. The moment it competes with the words in front of it, it has failed. Good background motion is slow, stays behind the content, holds still when asked, and stops working when nobody can see it. This guide covers eleven background patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-20**. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/background).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| A warm, soft hero with colour | [Soft colours that drift](#soft-colours-that-drift) | Works |
| A richer colour hero that never looks the same twice | [A mesh of colours that mixes slowly](#a-mesh-of-colours-that-mixes-slowly) | Works |
| Colour that feels printed, not digital | [Grain over a colour wash](#grain-over-a-colour-wash) | Works |
| A technical, structured feel | [A grid that fades at the edges](#a-grid-that-fades-at-the-edges) | Works |
| A section that answers the mouse, quietly | [Dots that light up around the pointer](#dots-that-light-up-around-the-pointer) | Works |
| A product that connects things | [Light running along thin lines](#light-running-along-thin-lines) | Works |
| A network, data or AI hero | [Dust drifting in the light](#dust-drifting-in-the-light) | Works |
| The bottom of a calm, airy section | [Waves rolling along the bottom](#waves-rolling-along-the-bottom) | Works |
| A bold launch or event page | [A floor gliding toward you](#a-floor-gliding-toward-you) | Conditional |
| — | [Strong colour behind the words](#strong-colour-behind-the-words) | Doesn't work |
| — | [A background that never rests](#a-background-that-never-rests) | Doesn't work |

## Rules that hold for all of them

1. **Body text over a background uses the full text colour.** This is the finding that matters most. Muted grey paragraph text reached 4.74:1 on plain white, just over the 4.5 that body text needs, and every background pushed it below: 3.8–4.4 over lines and dots, 3.1 over colour. With the text at 85% of the foreground colour, the worst moment over every pattern was 13:1 or better.
2. **Slow.** A drift cycle of 15–30 seconds reads as atmosphere; under about 8 seconds it reads as something happening, and the eye goes to it.
3. **Paint and transform only, on one layer.** None of the working patterns moves anything that takes up space: layout shift was 0 and there were 0 slow frames under a 4× slower CPU, in every pattern.
4. **Reduced motion holds it still.** Every working pattern changed 0% of its pixels with reduced motion on, in all three browsers. The look stays; the movement goes.
5. **It stops when nobody can see it.** CSS animations off screen cost little, but script-driven ones don't: the canvas particles draw 0 frames while scrolled away or on a hidden tab, and start again when they come back.
6. **Decoration only.** Every background is `aria-hidden` and ignores the pointer, so links and buttons over it work as usual.
7. **One per page, at the top.** A moving background is a moment, not wallpaper.

## What we measured

On each pattern's lab page (`/lab/background/<pattern>`):

- **How much moves at rest:** the share of the section's pixels that change over 0.7s.
- **Readability:** the paragraph's colour against the pixels right behind it, sampled over four frames with the text made transparent. The number is the worst moment (2nd percentile), not the average.
- **Reduced motion:** the share of pixels that change with `prefers-reduced-motion: reduce`.
- **Smoothness:** slow frames (over 50ms) with the CPU slowed 4× (Chromium).
- **Layout shift** in Chromium, and sideways overflow on a 375px phone.
- **Pattern checks:** whether the dot grid answers the mouse; whether the particles stop off screen and start again.

## Colour

### Soft colours that drift

**Works.** Three blurred blobs drift slowly behind the hero. About a quarter of the area changes at any moment, which is enough to feel alive and slow enough not to pull the eye. Readability held at 14:1 at its worst. The defaults use the theme's colours; on a black-and-white theme pass real hues, or the blobs are grey fog.

Use [`Aurora`](../skills/drapeui-motion/recipes/background/aurora.md).

### A mesh of colours that mixes slowly

**Works.** Four pools of colour circle each other on loops of different lengths, so the mix never repeats exactly. Most of the area changes slowly (two-thirds of pixels over 0.7s, each by a little), only paint, 0 slow frames. Muted text dropped to 3.1:1 here, the lowest of all the working patterns, so use the full text colour over it.

Use [`MeshGradient`](../skills/drapeui-motion/recipes/background/mesh-gradient.md).

### Grain over a colour wash

**Works.** A still film-grain texture over a gradient makes flat colour feel printed. Nothing moves, so there's nothing to turn off. Keep the strength low enough that it reads as texture, not dirt.

Use [`Grain`](../skills/drapeui-motion/recipes/background/grain.md).

## Structure

### A grid that fades at the edges

**Works.** Faint grid lines fade toward the edges and pan very slowly. Lines under text cost contrast even when faint: muted text fell to 3.8:1 in Firefox.

Use [`GridPattern`](../skills/drapeui-motion/recipes/background/grid-pattern.md).

### Dots that light up around the pointer

**Works.** A faint dot grid, where the dots near the mouse light up in colour and fade as it moves on. Nothing moves at rest (0%); it answered the mouse in all three browsers. Only a mouse lights it: on phones and with reduced motion it's the quiet grid.

Use [`DotGlow`](../skills/drapeui-motion/recipes/background/dot-glow.md).

### Light running along thin lines

**Works.** Faint curves lead in from both sides, and a short light runs along one every so often. Only 0.5–2% of the area changes at once, so it's the quietest of the moving patterns. The SVG is cropped to fit rather than stretched: stretching made the strokes uneven.

Use [`Beams`](../skills/drapeui-motion/recipes/background/beams.md).

### Dust drifting in the light

**Works.** Small dots drift on a canvas, with faint lines between close ones. While it was scrolled out of view it drew 0 frames in every browser, and it started again when it came back. Keep the density low: the lines between dots cost more as the count grows.

Use [`Particles`](../skills/drapeui-motion/recipes/background/particles.md).

### Waves rolling along the bottom

**Works.** Three layers of waves roll at different speeds along the bottom edge. Each wave repeats halfway along, so the loop has no seam; only transforms move. Keep them below the text, not under it.

Use [`Waves`](../skills/drapeui-motion/recipes/background/waves.md).

### A floor gliding toward you

**Conditional.** Grid lines stretch to a horizon and glide toward you. It measured clean (0 slow frames, still with reduced motion), but the look is strong and retro: it fits a launch, an event or a game, and fights a calm or serious brand. Put the horizon below the text so the lines don't run under the words.

Use [`PerspectiveGrid`](../skills/drapeui-motion/recipes/background/perspective-grid.md).

## Two ways it goes wrong

### Strong colour behind the words

**Doesn't work.** The same drifting blobs at full strength. As they pass under the paragraph, its worst moment fell to 1.3:1 in every browser: the words disappear for a moment every few seconds. Turning the colour down or the text up fixes it; the measured threshold is in rule 1.

### A background that never rests

**Doesn't work.** A gradient that sweeps fast and changes its blur as it goes, with no reduced-motion rule. With reduced motion on, it still changed almost every pixel. Wide, fast motion behind content is the kind that makes people with vestibular disorders feel sick, and they're the ones who turn reduced motion on.

The expensive part isn't where you'd expect: a 4× slower CPU produced no slow frames even for a full-section animated blur, because the browser paints it on the GPU. The cost shows up as battery and heat, which these tests don't measure; another reason to keep backgrounds slow and stop them off screen.

## The components

| Component | What it does |
| --- | --- |
| [`Aurora`](../skills/drapeui-motion/recipes/background/aurora.md) | soft blobs of colour drifting |
| [`MeshGradient`](../skills/drapeui-motion/recipes/background/mesh-gradient.md) | four colours mixing on loops that never line up |
| [`Grain`](../skills/drapeui-motion/recipes/background/grain.md) | film grain over a surface |
| [`GridPattern`](../skills/drapeui-motion/recipes/background/grid-pattern.md) | a faint line or dot grid fading at the edges |
| [`DotGlow`](../skills/drapeui-motion/recipes/background/dot-glow.md) | dots that light up around the pointer |
| [`Beams`](../skills/drapeui-motion/recipes/background/beams.md) | light running along thin curves |
| [`Particles`](../skills/drapeui-motion/recipes/background/particles.md) | drifting dots on a canvas that stops off screen |
| [`Waves`](../skills/drapeui-motion/recipes/background/waves.md) | layered waves along the bottom |
| [`PerspectiveGrid`](../skills/drapeui-motion/recipes/background/perspective-grid.md) | a grid floor gliding toward you |

## What the tests didn't cover

- **Battery and heat.** Frame times were measured, power wasn't. A background that runs for minutes on a laptop costs more than its frame times say.
- **Dark themes.** The lab ran on a light theme; colours over a dark background need their own contrast check.
- **Real phones.** The phone checks were an emulated 375px screen.
- **Feel.** Whether a background is calm or busy is a judgement; the numbers only say how much moves.
