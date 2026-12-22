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

```sh
npm run build   # dist/, the skill's script, and the effect lists in README.md and SKILL.md
npm test        # builds, then runs the tests
```

There is nothing to install: Node 20 or newer is enough.

## Rules

- No dependencies.
- Finished is the default: without JavaScript, in print, or with reduced motion, everything is in place.
- Commit what the build writes. CI fails when `dist/` or the skill's script is out of date.
- The skill's script starts no other program and makes no network call.
- [jeito](https://github.com/LabskAI/jeito) still has its own copy, in `rotor/` and `skills/rotor/`, and jeito.dev is
  built from that one. A change here does not reach the site until it is made there too.
