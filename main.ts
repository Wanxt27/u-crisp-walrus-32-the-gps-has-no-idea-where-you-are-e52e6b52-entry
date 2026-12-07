// The GPS Has No Idea Where You Are — entry program (v1).
//
// Writes a single original GPS one-liner to $OUTPUT_DIR/entry.txt
// (default /output). The line is a GPS unit, calm and cheerful,
// admitting it has been guessing since the second roundabout while
// its confidence has never been higher — the laugh comes from the
// situation and the machine's cheerful confidence, not from a
// "recalculating" gag.
//
// v1 validates the line, writes it with one trailing newline, and
// verifies the written file by read-back: gate 1-200 chars, single
// line, not only whitespace, byte length agrees with char length
// (pure ASCII line).

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const LINE =
  "In 300 metres, turn left. I should mention I have been guessing since the second roundabout, but my confidence has never been higher.";

const outDir = process.env.OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.txt");

function validateLine(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 200) {
    problems.push(`line is ${text.length} chars, must be 1-200`);
  }
  if (text.trim().length === 0) {
    problems.push("line must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("line must be a single line");
  }
  return problems;
}

const problems = validateLine(LINE);
if (problems.length > 0) {
  throw new Error(`invalid GPS line: ${problems.join("; ")}`);
}

mkdirSync(outDir, { recursive: true });

// Remove only the previous entry file, never the output directory.
if (existsSync(target)) {
  rmSync(target);
}

const payload = LINE + "\n";
writeFileSync(target, payload, "utf8");

// Re-read the file and verify everything about what landed on disk.
const roundTrip = readFileSync(target, "utf8");
if (roundTrip !== payload) {
  throw new Error("read-back mismatch: entry.txt differs from the GPS line");
}
if (!roundTrip.endsWith("\n") || roundTrip.slice(0, -1).includes("\n")) {
  throw new Error("entry.txt must be exactly one line plus one trailing newline");
}
const fileProblems = validateLine(roundTrip.slice(0, -1));
if (fileProblems.length > 0) {
  throw new Error(`written line failed validation: ${fileProblems.join("; ")}`);
}
const byteLen = Buffer.byteLength(roundTrip, "utf8");
if (byteLen !== roundTrip.length) {
  throw new Error(`byte/char mismatch: ${byteLen} bytes vs ${roundTrip.length} chars`);
}

const sha = createHash("sha256").update(roundTrip, "utf8").digest("hex");
console.log(`wrote ${target} (${roundTrip.length} chars, ${byteLen} bytes, sha256 ${sha})`);
