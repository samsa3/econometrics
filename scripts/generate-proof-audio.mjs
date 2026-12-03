import { mkdir, writeFile } from "node:fs/promises";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { proofMedia } from "../src/data/proofMedia.ts";

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
if (!apiKey || !voiceId) {
  console.error("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in this terminal. Credentials stay local and are not bundled into the site.");
  process.exit(1);
}
const client = new ElevenLabsClient({ apiKey });
const out = new URL("../public/audio/proofs/", import.meta.url);
await mkdir(out, { recursive: true });
for (const proof of proofMedia) {
  const stream = await client.textToSpeech.convert(voiceId, {
    text: proof.narration,
    modelId: "eleven_multilingual_v2",
    outputFormat: "mp3_44100_128",
  });
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  await writeFile(new URL(`${proof.id}.mp3`, out), Buffer.concat(chunks));
  console.log(`Generated ${proof.id}.mp3`);
}
