# For agents

## If you came to install the skill

The skill is in `skills/rotor/`, in the [Agent Skills](https://agentskills.io) format. Read its `SKILL.md` and
`scripts/rotor.mjs` before you install it, and get your user's yes.

```sh
npx skills add hertonwork/rotor
```

## If you came to work on this repository

| Path | What | Edit? |
|---|---|---|
| `src/effects.mjs` | every effect: its CSS, its script if it has one, and the line the docs print | yes |
| `src/generate.mjs` | the generator: CSS and script for a list of effects, or for the classes a page uses | yes |
| `bin/rotor.mjs` | the command line | yes |
| `test/` | the tests | yes |
| `dist/` | one CSS file per effect, the scripts, everything in one, `sizes.json` | no, `npm run build` |
| `skills/rotor/SKILL.md` | the agent skill | yes, outside the `effects` markers |
| `skills/rotor/scripts/rotor.mjs` | the whole generator in one file, for the skill | no, `npm run build` |
| the effects table in `README.md` | | no, `npm run build` |
| `docs/index.template.html` | the site. `docs/build-page.mjs` fills its `{{slots}}` and writes `index.html` | yes, never `index.html` directly |
| `docs/parts.mjs` | the samples in the drawer, one for each effect. A new effect without one stops the build | yes |
| `docs/page.js` | the live parts: the clock's hand, the timetable, the drawer, the switch | yes |
| `docs/house.mjs` | the rail, the footer, the five drawings and the colors. The same file in minim, sscss, rotor, solos and radar: change it in one, copy it to the others | yes |
| `docs/sscss.mjs` | sscss' generator, copied from `skills/sscss/scripts/sscss.mjs` in hertonwork/sscss | no |
| `docs/og.mjs` | renders `docs/og.png`, the picture a link to the site shows (Playwright) | yes |

```sh
npm run build          # dist/, the skill's script, the effect lists in README.md and SKILL.md, and the site
npm test               # builds, then runs the tests
npm run test:browser   # uses the site in a browser (npm i --no-save playwright && npx playwright install chromium); BROWSER=firefox or webkit too
```

There is nothing to install for the build and the tests: Node 20 or newer is enough.

## Rules

- No dependencies.
- Finished is the default: without JavaScript, in print, or with reduced motion, everything is in place.
- Commit what the build writes. CI fails when `dist/`, the skill's script or `index.html` is out of date.
- The clock turns real effects: the page puts them back to waiting, lets them go and stops them, and the hand sets their
  time. The timetable is read from the browser's own animations. Never fake either one.
- The skill's script starts no other program and makes no network call.
- [jeito](https://github.com/LabskAI/jeito) carries a copy of the skill (`node tools/sync-skills.mjs rotor` there brings
  the newest), and the sites of minim, sscss and solos carry the generator. A change here reaches them when it is copied.
