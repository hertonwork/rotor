# rotor

Motion for web pages. One class per effect, and a page carries only the effects it uses.

<p align="center">
  <a href="https://rotor.herton.work/"><img src="docs/demo.gif" width="720" alt="The site: a hand turns the clock, and a small bakery page follows it. Words rise, the bread steams, the bars grow, forwards and backwards, while a timetable shows when each effect starts and stops."></a>
  <br><sub><a href="https://rotor.herton.work/">rotor.herton.work</a>: turn the hand of the clock and watch the effects, then pick the ones you want.</sub>
</p>

Written as the third piece beside [minim](https://github.com/hertonwork/minim) and [sscss](https://github.com/hertonwork/sscss), and it works on any page without them. No dependencies. [jeito.dev](https://jeito.dev/) moves with it too.

**Draft.** Not on npm yet. Clone this repository and use it from here, or give an agent the skill: `npx skills add hertonwork/rotor`.

```html
<h1 class="ro-words"><span>Words</span> <span>rise</span></h1>
<ul class="ro-cascade"><li>one</li><li>two</li></ul>
```

```sh
node bin/rotor.mjs page.html --write    # puts the CSS and script this page needs into the page
node bin/rotor.mjs --pick ro-tilt       # prints them for a list of effects
node bin/rotor.mjs --list               # every effect
```

With a bundler, import single files instead: `dist/ro-tilt.css`, `dist/ro-bars.css` and `dist/ro-bars.js`.

## How it behaves

- **Finished is the default.** Without JavaScript, in print, or for someone who asks for less motion, everything is in place.
- **Most effects are CSS only.** Those marked `see` share one small script that holds them until they scroll into view.
- **One thing takes the pointer.** `ro-flip`, `ro-arrow` and `ro-line` answer hover and keyboard focus on themselves, `ro-swing` on its parent, which keeps still. To play one from a larger card, turn `ro-on` on and off from the card.
- **Parts the browser skips wait too.** An effect inside `content-visibility:auto` holds until its part is laid out and reached.
- **Older browsers lose the movement, never the content.** `ro-tilt`, `ro-flood` and the sliding pill in `ro-tabs` need scroll timelines or anchor positioning.

## Effects

<!-- effects -->
| class | what it does | CSS bytes | script |
|---|---|---|---|
| `ro-words` | headline words rise into place, one after another, on load | 587 |  |
| `ro-letters` | giant letters climb up from behind an edge | 622 | see |
| `ro-show` | a block fades and slides in when you reach it | 162 | see |
| `ro-cascade` | the rows of a list arrive one by one | 621 | see |
| `ro-pop` | a badge or chart label pops out, slightly late | 157 | see |
| `ro-tilt` | a panel lies back in perspective and stands up as you scroll | 245 |  |
| `ro-flood` | a circle of color fills the section behind the text as you scroll | 714 |  |
| `ro-wipe` | the next panel wipes over the last when you switch | 216 |  |
| `ro-tabs` | a pill slides under the chosen tab | 622 |  |
| `ro-swap` | one thing turns into another: a failed check into a fixed one, a copy icon into a tick | 318 |  |
| `ro-bars` | the columns of a chart grow from the axis in turn | 555 | see |
| `ro-draw` | a line draws itself | 149 | see |
| `ro-fill` | a progress bar fills to its value | 167 | see |
| `ro-type` | monospace text types itself, with a caret | 357 | see |
| `ro-spin` | a loader turns while work is under way | 198 |  |
| `ro-flip` | a card turns on its hinge to show its other side | 340 |  |
| `ro-glow` | a soft light breathes behind something | 317 |  |
| `ro-nav` | the top bar changes tone with the section under it | 148 | nav |
| `ro-swing` | something hanging from a peg swings, then settles; it swings again when the pointer reaches its parent, the peg | 484 |  |
| `ro-arrow` | a button's arrow leans forward on hover | 177 |  |
| `ro-line` | a link's underline runs across on hover | 230 |  |
<!-- /effects -->

Two more scripts belong to attributes: `data-copy="text"` copies on click and shows a tick (`data-copy data-from="#id"` copies what that element says), and `data-scene="900"` plays children marked `data-at="1"`, `data-at="2"` in turn, with a pause button marked `data-pause`.

Bytes are before compression. Effects that share rules, such as staggering, carry them once.

What rotor writes starts with one short comment, `/*! rotor herton.work */`, so people who read the source of a page can find where its motion came from. Please leave it in.

## Work on it

`src/effects.mjs` holds every effect, `src/generate.mjs` the generator. `npm test` builds and tests. The build also writes the agent skill's script and effect list in `skills/rotor/`, and the site: `index.html`, from `docs/`. `npm run test:browser` uses the site the way a visitor does and needs Playwright.

By Herton Fontineli. MIT. The set of effects was chosen after studying [tasteskill.dev](https://www.tasteskill.dev), and the code is original.
