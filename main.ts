// Entry for make.fun's "One-Star Reviews of Planet Earth" bounty
// (u-obitoo2005-one-star-reviews-of-planet-earth-82746f2b).
//
// Reads the single review line from LINE.txt next to this file and
// writes it to /output/entry.txt, byte for byte, with no trailing
// newline. The line is a one-star review of Planet Earth, written like
// a dissatisfied customer. The gate requires under 160 characters.
//
// Deterministic: fixed input file, no randomness, no clock, no network.
// The output directory can be overridden with MAKEFUN_OUTPUT_DIR
// (or OUTPUT_DIR) for local runs.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MAX_CHARS = 159;
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
const linePath = join(dirname(fileURLToPath(import.meta.url)), "LINE.txt");

const raw = readFileSync(linePath, "utf8");
const line = raw.replace(/\r?\n$/, "");

if (line.length < 1 || line.length > MAX_CHARS) {
  throw new Error(`Entry must be 1-${MAX_CHARS} characters, got ${line.length}`);
}
if (line.trim() === "" || line.includes("\n") || line.includes("\r")) {
  throw new Error("Entry must be one non-blank line");
}
if (line !== line.trim()) {
  throw new Error("Entry must not start or end with whitespace");
}
if (/[^\x00-\x7F]/.test(line)) {
  throw new Error("Entry must be ASCII-only so chars and bytes agree");
}

mkdirSync(outDir, { recursive: true });
const tmpPath = `${outPath}.tmp`;
writeFileSync(tmpPath, line, "utf8");
renameSync(tmpPath, outPath);

const written = readFileSync(outPath);
if (!written.equals(Buffer.from(line, "utf8"))) {
  throw new Error("Verification failed: entry.txt does not match LINE.txt");
}
console.log(`Wrote ${written.length}-byte entry to ${outPath}`);
