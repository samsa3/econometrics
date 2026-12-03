# Fieldnotes · Econometrics for Data Science

A local-first, interactive study site built from the supplied 2026 course pack. The detailed lessons cover the available lecture materials through week 3. IV and time-series topics appear on the course map but stay clearly marked as waiting for their lecture materials.

## Run locally

```powershell
pnpm install
pnpm dev
```

Use Node.js 22 or newer and pnpm. If Windows reports that no Node version is active, run `nvm install 22` and `nvm use 22`, then install and start the site. Open the local address printed by Vite. Study scores are saved in this browser on this device. The static production build can also be hosted later with `pnpm build`.

## Generate the ElevenLabs lesson audio

The lesson scripts are written as spoken teaching text: generation prompts and voice directions are not included in the text sent to ElevenLabs. Audio is generated locally into `public/audio/`, then played from the chapter page. API credentials are used by the local generation script only; they are never sent to or bundled into the website.

1. Enable ElevenLabs access and set the API key in the PowerShell terminal running these commands: `$env:ELEVENLABS_API_KEY = "your-key"`.
2. Run `pnpm audio:voices` to list premade voices available to the account.
3. Set `$env:ELEVENLABS_VOICE_ID = "voice-id-from-the-list"`.
4. Run `pnpm audio:generate` to generate one MP3 per supplied lecture chapter.

`public/audio/*.mp3` is git-ignored by default because generated files can be large. Keep a private copy or remove that ignore rule if the built site should include the audio assets.

## Proof voice-overs and animations

Five proof explainers are prepared in `src/data/proofMedia.ts`: OLS slope derivation, omitted-variable bias, OLS unbiasedness, Gauss–Markov efficiency, and OLS consistency. Each includes an intuition hook, a full spoken narration, a slide outline, and a transcript. The lesson pages embed the MP3 voice-over and a step-by-step interactive diagram. Advance the proof one step at a time; no video files or external player are needed.

Use the ElevenLabs account API key and a voice ID from `pnpm audio:voices` to create the separate proof voice-overs: `$env:ELEVENLABS_API_KEY = "your-key"`, `$env:ELEVENLABS_VOICE_ID = "voice-id"`, then `pnpm audio:proofs`. The script saves MP3 files to `public/audio/proofs/`; the spoken scripts contain no generation directions. Keep credentials in the terminal only.

## Course structure

- Detailed chapters: probability foundations; regression foundations; multiple regression; OLS assumptions and unbiasedness; inference; consistency and asymptotics; functional form; qualitative information.
- Outline-only chapters: instrumental variables; time-series foundations; linear time series; time-series OLS.
- Optional math: three stand-alone refreshers for algebra and summation, functions and logarithms, and derivatives and optimization. They appear on the course map with dashed support links, but never gate an econometrics chapter or count toward core progress. Math content draws on OpenStax College Algebra and Calculus Volume 1: [linear equations](https://openstax.org/books/college-algebra/pages/2-key-concepts), [series notation](https://openstax.org/books/college-algebra-2e/pages/9-4-series-and-their-notations), [logarithmic functions](https://openstax.org/books/college-algebra/pages/6-3-logarithmic-functions), [derivatives](https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative), and [applied optimization](https://openstax.org/books/calculus-volume-1/pages/4-7-applied-optimization-problems).
- Practice: source-based questions with hints, worked feedback, and exam-style prompts. The five-question mastery check requires at least four correct. Both question order and answer choice order are randomized; passed econometrics chapters remain unlocked, and scores stay in browser storage.
- Visuals: interactive SVG explainers for group means, regression fit, residuals, sampling uncertainty, large-sample behavior, functional form, categories, math refreshers, and step-by-step proof animations.
- Worked examples: 19 click-through solutions across the eight detailed econometrics chapters and three optional math refreshers. Reveal the reasoning one step at a time; assumptions, interpretation, common pitfalls, and sources appear with the final step. Several examples adapt themes from Tutorial 1 (2026), while their numbers are explicitly illustrative.
- Visual calculations: charts share the same data and geometry helpers used by `pnpm test:visual`, which checks plotted means, fitted lines, proof-sketch geometry, derivative tangents, and inference plot bounds.

## Sources

Content is adapted from the supplied lecture decks, proof notes, theorem handout, omitted-variable-bias note, Tutorial 1 (2026), and in-scope portions of the supplied exam solutions. The course map follows the Econometrics for Data Science 2026 outline. Document-specific administrative instructions are not treated as study-site requirements.
