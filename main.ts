// Invent a Word We Need — round 3 entry (make.fun)
// https://make.fun — competition u-deranalabs-invent-a-word-we-need-17a020e0
//
// The entry is one invented English word plus a one-line definition, written
// to /output/entry.txt. The gate requires UTF-8 text of 1 to 140 characters,
// not only white space. The judge compares entries two at a time and weighs,
// most important first: a real gap, a definition that lands in one reading,
// a word that is sayable, spellable and memorable, and a fresh pairing.
//
// How the word was chosen: three candidate coinages were scored 1-5 on three
// explicit criteria — (a) how real and instantly recognisable the gap is,
// (b) how original the pairing is (cliches avoided: phone/tech doom-words,
// food words, German loans, retreads of existing phrases), (c) how memorable
// the word is at first sight (sayable, spellable, sounds English-grown).
// The highest total wins; ties break on gap, then originality, then order.
//
//   phonelorn — "the loneliness of sitting beside someone who is lost in
//     their phone."  gap 5, originality 4, memorable 4  => 13
//     (Names the feeling of the ignored person; "phubbing" only names the
//     act. Strong, but "lorn" is archaic and phone territory is crowded.)
//   sometimer — "someone who always says 'we should hang out sometime'
//     and never means it."  gap 5, originality 5, memorable 5 => 15
//     (A kind of person everyone recognises at once; the blend echoes
//     "old-timer", so it sounds as though English grew it. "Never means
//     it" is the exact sting: the "sometime" is a polite fiction, a soft
//     no dressed as a plan. The winner.)
//   jokelag — "laughing at a joke hours after everyone else, when it
//     finally clicks."  gap 4, originality 4, memorable 5  => 13
//     (A real, delightful moment, but a smaller gap than the other two.)
//
// The program is fully deterministic: no input, no randomness, no network,
// no clock. Every run writes the exact same bytes.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Candidate = {
  word: string;
  definition: string;
  gap: number; // 1-5: real, instantly recognisable gap
  originality: number; // 1-5: fresh pairing, no cliche
  memorable: number; // 1-5: sayable, spellable, sticks at first sight
};

const CANDIDATES: Candidate[] = [
  {
    word: "phonelorn",
    definition: "the loneliness of sitting beside someone who is lost in their phone.",
    gap: 5,
    originality: 4,
    memorable: 4,
  },
  {
    word: "sometimer",
    definition:
      "someone who always says \"we should hang out sometime\" and never means it.",
    gap: 5,
    originality: 5,
    memorable: 5,
  },
  {
    word: "jokelag",
    definition: "laughing at a joke hours after everyone else, when it finally clicks.",
    gap: 4,
    originality: 4,
    memorable: 5,
  },
];

function score(c: Candidate): number {
  return c.gap + c.originality + c.memorable;
}

// Highest total wins; ties break on gap, then originality, then first listed.
function pick(candidates: Candidate[]): Candidate {
  let best = candidates[0];
  for (const c of candidates.slice(1)) {
    if (
      score(c) > score(best) ||
      (score(c) === score(best) && c.gap > best.gap) ||
      (score(c) === score(best) && c.gap === best.gap && c.originality > best.originality)
    ) {
      best = c;
    }
  }
  return best;
}

// The gate: /output/entry.txt must be UTF-8 text of 1 to 140 characters,
// not only white space. A dictionary headword is lowercase, so the entry
// opens with the lowercase word, then a colon, then the one-line definition.
function buildEntry(c: Candidate): string {
  return `${c.word}: ${c.definition}`;
}

function validateEntry(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`entry must be 1-140 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // The entry is plain ASCII, so its byte length equals its character length.
  if (Buffer.byteLength(text, "utf8") > 140) {
    throw new Error("entry must be at most 140 bytes");
  }
}

function main(): void {
  const winner = pick(CANDIDATES);
  const entry = buildEntry(winner);
  validateEntry(entry);

  // The grader runs the program with /output mounted; OUTPUT_PATH exists
  // only so the entry can be verified locally. Default is the real target.
  const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  // No trailing newline: the file holds exactly the entry, nothing more,
  // which also keeps it smallest for the size tie-break.
  writeFileSync(outPath, entry, "utf8");
  console.log(`wrote ${outPath} (${[...entry].length} chars): ${entry}`);
}

main();
