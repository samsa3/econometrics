import { mkdir, writeFile } from "node:fs/promises";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import narrations from "../src/data/narration.json" with { type: "json" };

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("Set ELEVENLABS_API_KEY in this terminal. The key is used only by this local script, never by the website.");
  process.exit(1);
}
const client = new ElevenLabsClient({ apiKey });

if (process.argv.includes("--list-voices")) {
  const result = await client.voices.getAll();
  for (const voice of result.voices.filter((item) => item.category === "premade")) {
    console.log(`${voice.name}\t${voice.voiceId}`);
  }
  process.exit(0);
}

const voiceId = process.env.ELEVENLABS_VOICE_ID;
if (!voiceId) {
  console.error("Choose a premade voice from `pnpm audio:voices`, then set ELEVENLABS_VOICE_ID in this terminal.");
  process.exit(1);
}

await mkdir(new URL("../public/audio/", import.meta.url), { recursive: true });
for (const lesson of narrations) {
  const stream = await client.textToSpeech.convert(voiceId, {
    text: lesson.text,
    modelId: "eleven_multilingual_v2",
    outputFormat: "mp3_44100_128",
  });
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  await writeFile(new URL(`../public/audio/${lesson.id}.mp3`, import.meta.url), Buffer.concat(chunks));
  console.log(`Generated ${lesson.id}.mp3`);
}
