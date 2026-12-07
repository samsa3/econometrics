# Agent handoff: Fieldnotes · Econometrics for Data Science

## Project purpose

This repository contains a local-first, interactive study website for the user's Econometrics for Data Science course. It teaches the available material from first principles using a prerequisite graph, explanatory lessons, visualizations, narrated proofs, worked examples, and randomized mastery checks. The main implementation is in `src/`; consult `README.md` for learner-facing setup and ElevenLabs audio generation instructions.

The repository is public at <https://github.com/samsa3/econometrics>.

## Course scope and learning design

- Eight detailed econometrics chapters are authored for the supplied course material through week 3: probability foundations, simple regression, multiple regression, OLS assumptions and unbiasedness, inference, asymptotics/consistency, functional form, and qualitative variables.
- Instrumental variables and time-series chapters are on the graph as outline-only topics. They should remain marked as awaiting their lecture material unless the user supplies sources.
- Three optional math refreshers cover algebra/summation, functions/logarithms, and derivatives/optimization. They are always available and visually connected to relevant econometrics chapters, but they must not be used as prerequisites or affect core progress.
- The course map is a prerequisite graph rather than a linear chapter list. Core chapters unlock based on passed prerequisites. A five-question mastery check requires four correct answers; exercise and option order are randomized. Scores and completion state are stored in browser `localStorage`.
- Lessons include interactive SVG explanations. Five proof-heavy topics have separately generated MP3 narrations embedded in the site and step-by-step proof diagrams; there are no video assets. The five tracked audio files are in `public/audio/proofs/` and are intentionally included because the site references them.
- There are 19 step-through worked examples across the eight detailed chapters and three optional math refreshers. Each has ordered calculations/reasoning plus assumptions, result, interpretation, common pitfall, and source.

Course material was adapted from the user's supplied lecture decks, proof notes, theorem handout, omitted-variable-bias note, Tutorial 1 (2026), exam solutions, and 2026 course outline. The source PDFs themselves are not stored in this repository; ask the user to attach/provide them if a task needs source-level checking or new lecture coverage. Optional math refreshers cite OpenStax resources in `README.md`.

## Code map

- `src/main.tsx` mounts the React application; `src/App.tsx` holds the course map, navigation, lesson/practice views, progress/unlock logic, visual explainers, proof animations, and reveal-one-step-at-a-time worked-example UI.
- `src/data/course.ts` is the canonical chapter/prerequisite/outcome/lesson/exercise/narration data. It attaches examples by chapter id from `workedExamples.mjs`.
- `src/data/workedExamples.mjs` contains the 19 worked examples; `workedExamples.d.mts` provides its TypeScript declarations.
- `src/data/visualMath.mjs` contains shared calculations/geometry used by plotted SVGs. `visualMath.d.mts` declares its TypeScript interface. Keep chart data and chart geometry derived from these helpers where possible.
- `scripts/visualMath.test.mjs` uses Node's built-in test runner to check plotted means, fitted lines/residuals, proof-sketch OLS geometry, regression-line bounds, derivative tangents, inference plot bounds, and worked-example coverage.
- `src/data/proofMedia.ts` contains the five proof scripts, intuition hooks, slide outlines, and transcripts. Proof audio file names match the proof ids.
- `src/data/narration.json` contains spoken lesson narration. `scripts/generate-audio.mjs` and `scripts/generate-proof-audio.mjs` generate local ElevenLabs audio; credentials are read from environment variables and must not be committed.
- `src/styles.css` contains the visual system and responsive styling. `index.html` is the Vite entry page.

## Run and verify

Use Node.js 22+ and pnpm:

```powershell
pnpm install
pnpm dev
pnpm typecheck
pnpm test:visual
pnpm build
```

The previous implementation pass completed the TypeScript check, production build, and all 7 visual-math checks. For any future changes, run the relevant checks before committing. `node_modules/` and `dist/` are ignored. `.env` is ignored; `.env.example` contains blank ElevenLabs variable names only.

## Existing implementation decisions and known limits

- Avoid changing prerequisite semantics when editing course content: optional math stays non-gating; outline-only chapters stay unavailable until their source content is supplied.
- Avoid presenting association as causation without the identifying assumptions. Worked-example numerical values adapted from tutorial themes are explicitly illustrative.
- Keep narration sent to ElevenLabs as spoken teaching text only; generation directions belong outside the script text.
- Charts should accurately represent the values and transformations described. Reuse/test `visualMath.mjs` when changing them.
- Previous Playwright CLI visual review could not be completed: Edge launch failed in this environment, and WebKit could not reach the local dev server. The code/build/math checks passed, but a real browser visual pass remains useful.
- Generated full-lesson audio at `public/audio/*.mp3` is not present/tracked by default; only the five proof MP3s are currently tracked. The README explains regenerating audio locally. Confirm with the user before committing additional generated audio or large media.

## Git state at handoff

- Branch: `main`, tracking `origin/main` (`https://github.com/samsa3/econometrics.git`).
- The previously published implementation commit was `e491d30` (`Build interactive econometrics study site`). The new handoff file and this task's cleanup/commit will appear in the following commit.
- The Git working tree was clean before this documentation change.
- No existing files named `HANDOFF*` or `PLAN*` were present under the repository root or its task workspace, so there were no old handoff/plan files to remove.
