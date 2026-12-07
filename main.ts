// GPS entry, third draft.
//
// A navigation unit that has quietly given up leading: it has trailed
// the driver for twenty minutes, rates the driver's instincts as equal
// to its own, and proposes they discover the next turn together. The
// joke lives in that cheerful surrender, not in any recalculating gag.
//
// The program writes the line, and only the line, to the entry file
// the scorer reads, then proves the file is exactly right before it
// exits: one line, 1-200 characters, one trailing newline.

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";

const JOKE =
  "I have been following you for twenty minutes now, and honestly, your instincts are as good as mine, so turn left and let's find out together.";

const out = process.env.OUTPUT_DIR ?? "/output";
const dest = path.join(out, "entry.txt");

function die(reason: string): never {
  throw new Error(reason);
}

if (JOKE.length < 1) die("joke is empty");
if (JOKE.length > 200) die(`joke is ${JOKE.length} characters, over the 200 limit`);
if (JOKE.trim() === "") die("joke is only whitespace");
if (JOKE.includes("\n") || JOKE.includes("\r")) die("joke must stay on one line");

fs.mkdirSync(out, { recursive: true });

// Only the old entry file goes, never the directory around it.
if (fs.existsSync(dest)) fs.rmSync(dest);

fs.writeFileSync(dest, JOKE + "\n", "utf8");

const saved = fs.readFileSync(dest, "utf8");
if (saved !== JOKE + "\n") die("entry file does not match the joke");
if (saved.split("\n").length !== 2) die("entry file must be one line plus one trailing newline");
if (saved.slice(0, -1).length !== JOKE.length) die("written joke changed length");

const bytes = Buffer.byteLength(saved, "utf8");
if (bytes !== saved.length) die(`entry is ${bytes} bytes but ${saved.length} characters`);
const digest = crypto.createHash("sha256").update(saved, "utf8").digest("hex");
console.log(`entry.txt ready: ${saved.length} chars, ${bytes} bytes, sha256 ${digest}`);
