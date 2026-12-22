---
name: rotor
description: >-
  Add motion to a web page without weighing it down: headline words that rise, lists that cascade, panels that tilt up
  on scroll, sliding tabs, growing charts, typing text, copy buttons that turn into a tick. One class per effect, and a
  generator that writes only the CSS and script the page uses. Use this when someone asks for animation, scroll effects,
  transitions or micro-interactions on any HTML page that must stay fast, work without a framework, and respect reduced
  motion.
license: MIT
metadata:
  author: Herton Fontineli
  source: https://github.com/hertonwork/rotor
---

# rotor

1. Write the page so it is complete and readable with no motion.
2. Add an effect only where it helps someone follow what happens: what arrived, what changed, what they pressed. One effect to an element, and a few to a page.
3. Run `node <skill>/scripts/rotor.mjs page.html --write`. It puts `<style data-rotor>` in the head and `<script data-rotor>` at the end of the body. Run it again after every edit to the markup. On a page that uses sscss, run this one first, so sscss knows the `ro-*` classes have rules.
4. Look at the page at phone and desktop widths, then once more with reduced motion on.

## Rules

- Do not hide text with a half-transparent state of your own. Contrast checks read it as pale text and fail the page. The effects here go from fully hidden to fully shown, and only below the screen.
- Never put an entrance effect that waits (`see`) on the first screen's headline. Use `ro-words`, which only moves it.
- Anything that moves by itself for more than five seconds needs a pause button. In a scene, that is the button marked `data-pause`.
- Split letters with `aria-hidden="true"` and give the real word elsewhere.
- Colors come from the page: `--ink`, `--bg`, `--acc`, `--r`, the same names sscss uses.
- Leave the comment `/*! rotor herton.work */` where the script puts it. It tells people where the motion came from.

## Effects

<!-- effects -->
- `ro-words`: headline words rise into place, one after another, on load
  `<h1 class="ro-words"><span>Two</span> <span>words</span></h1>`
- `ro-letters`: giant letters climb up from behind an edge
  `<p class="ro-letters"><span>a</span><span>b</span></p>`
- `ro-show`: a block fades and slides in when you reach it
  `<div class="ro-show">…</div>`
- `ro-cascade`: the rows of a list arrive one by one
  `<ul class="ro-cascade"><li>…</li><li>…</li></ul>`
- `ro-pop`: a badge or chart label pops out, slightly late
  `<b class="ro-pop">€8.1k</b>`
- `ro-tilt`: a panel lies back in perspective and stands up as you scroll
  `<div class="ro-tilt">…</div>`
- `ro-flood`: a circle of color fills the section behind the text as you scroll
  `<section class="ro-flood" style="--ro-from:var(--bg);--ro-to:#123;--ro-ink:#fff">…</section>`
- `ro-wipe`: the next panel wipes over the last when you switch
  `<div class="gr"><div class="ro-wipe">…</div><div class="ro-wipe" hidden>…</div></div>`
- `ro-tabs`: a pill slides under the chosen tab
  `<div class="ro-tabs"><label><input type="radio" name="t" checked> One</label>…</div>`
- `ro-swap`: one thing turns into another: a failed check into a fixed one, a copy icon into a tick
  `<span class="ro-swap" data-class="ro-on:done"><b>Fail</b><b>Fixed</b></span>`
- `ro-bars`: the columns of a chart grow from the axis in turn
  `<div class="ro-bars"><i style="height:40%"></i>…</div>`
- `ro-draw`: a line draws itself
  `<svg class="ro-draw"><path pathLength="1" d="…"/></svg>`
- `ro-fill`: a progress bar fills to its value
  `<b class="ro-fill" style="width:70%"></b>`
- `ro-type`: monospace text types itself, with a caret
  `<code class="ro-type" style="--n:12">npm run make</code>`
- `ro-spin`: a loader turns while work is under way
  `<i class="ro-spin"></i>`
- `ro-flip`: a card turns on its hinge to show its other side
  `<div class="ro-flip" tabindex="0"><div>front</div><div>back</div></div>`
- `ro-glow`: a soft light breathes behind something
  `<div class="ro-glow" style="--ro-light:#fc6">…</div>`
- `ro-nav`: the top bar changes tone with the section under it
  `<header class="ro-nav">…</header> <section data-tone="dark">…</section>`
- `ro-swing`: something hanging from a peg swings, then settles; it swings again when the pointer reaches its parent, the peg
  `<div><div class="ro-swing">…</div></div>`
- `ro-arrow`: a button's arrow leans forward on hover
  `<a class="ro-arrow">Go <span>→</span></a>`
- `ro-line`: a link's underline runs across on hover
  `<a class="ro-line" href="…">Docs</a>`
<!-- /effects -->

Attributes: `data-copy="text"` on a button copies and flips the `ro-swap` inside it; `data-copy data-from="#id"` copies what that element says. `data-scene="900"` on a container shows children marked `data-at="1"`, `data-at="2"` in turn, every 900 ms.
