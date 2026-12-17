// Fastest Bulk IBAN Checksum Validator in Node.
//
// Reads the single input file from $MAKEFUN_INPUT_DIR (or /input),
// validates one IBAN per line with the ISO 13616 mod-97 check, and writes
// "<CC> VALID" or "<CC> INVALID" per line to $MAKEFUN_OUTPUT_DIR
// (or /output).
//
// One pass over the input bytes: spaces are skipped and a-z is upper-cased
// as each byte is seen, the mod-97 remainder is carried in a plain Number
// and reduced only when it grows past 1e12, so there is no BigInt and no
// per-line string is ever built. Answers are written straight into a
// pre-sized output buffer. A line that already fails (bad character, wrong
// length, bad country code) stops being scanned as soon as its answer is
// settled.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const files = readdirSync(inDir, { withFileTypes: true });
let inName = "";
for (const f of files) {
  if (f.isFile() && f.name.endsWith(".in")) { inName = f.name; break; }
}
if (!inName) {
  for (const f of files) {
    if (f.isFile()) { inName = f.name; break; }
  }
}
const outName = inName.endsWith(".in") ? inName.slice(0, -3) + ".out" : inName + ".out";

const buf = readFileSync(inDir + "/" + inName);
const n = buf.length;

// A leading UTF-8 byte-order mark is not judged; skip it if present.
let start = 0;
if (n >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) start = 3;

// Count lines so the output buffer can be sized exactly (at most 11 bytes
// per answer line). A trailing LF starts no further line.
let lines = 0;
let p = start;
while (true) {
  const nl = buf.indexOf(10, p);
  if (nl === -1) break;
  lines++;
  p = nl + 1;
}
if (p < n) lines++;

const out = Buffer.allocUnsafe(lines * 11);
let o = 0;
let i = start;

while (i < n) {
  let e = buf.indexOf(10, i);
  if (e === -1) e = n;

  let len = 0;        // characters left after spaces are stripped
  let bad = 0;        // pattern or length failure
  let c0 = 0, c1 = 0; // first two characters, upper-cased
  // Numeric values of the first four characters (they move to the end for
  // the mod-97 check): v is 0-9 for a digit, 10-35 for a letter; w is the
  // width in digits, 1 or 2.
  let v0 = 0, v1 = 0, v2 = 0, v3 = 0;
  let w0 = 0, w1 = 0, w2 = 0, w3 = 0;
  let r = 0; // running remainder

  for (let j = i; j < e; j++) {
    let b = buf[j];
    if (b === 32 || b === 13) continue; // space (and CR) stripped
    if (b >= 97 && b <= 122) b -= 32;   // a-z -> A-Z
    const k = len;
    if (k === 0) c0 = b;
    else if (k === 1) c1 = b;
    if (b >= 48 && b <= 57) {
      if (k < 2) bad = 1; // the country code must be letters
      const d = b - 48;
      if (k < 4) {
        if (k === 0) { v0 = d; w0 = 1; }
        else if (k === 1) { v1 = d; w1 = 1; }
        else if (k === 2) { v2 = d; w2 = 1; }
        else { v3 = d; w3 = 1; }
      } else {
        r = r * 10 + d;
        if (r >= 1e12) r %= 97;
      }
    } else if (b >= 65 && b <= 90) {
      if (k === 2 || k === 3) bad = 1; // check digits must be digits
      const v = b - 55; // A = 10 ... Z = 35
      if (k < 4) {
        if (k === 0) { v0 = v; w0 = 2; }
        else if (k === 1) { v1 = v; w1 = 2; }
        else if (k === 2) { v2 = v; w2 = 2; }
        else { v3 = v; w3 = 2; }
      } else {
        r = r * 100 + v;
        if (r >= 1e12) r %= 97;
      }
    } else {
      bad = 1; // punctuation, a letter outside A-Z, anything else
    }
    len++;
    if (len > 34) bad = 1;
    if (bad && k >= 1) break; // country code known, answer is settled
  }

  if (len < 15 || len > 34) bad = 1;

  if (!bad) {
    // The first four characters move to the end: apply their saved values.
    r = w0 === 2 ? r * 100 + v0 : r * 10 + v0;
    r %= 97; // unconditional: only now is r < 97 guaranteed, so the next
    // three steps stay far below 1e12 (at most 9735, 973535, 97353535)
    // and need no check of their own.
    r = w1 === 2 ? r * 100 + v1 : r * 10 + v1;
    r = w2 === 2 ? r * 100 + v2 : r * 10 + v2;
    r = w3 === 2 ? r * 100 + v3 : r * 10 + v3;
    r %= 97;
    if (r !== 1) bad = 1;
  }

  if (!bad) {
    out[o++] = c0;
    out[o++] = c1;
    out[o++] = 32; // space
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
    out[o++] = 10; // LF
  } else {
    if (c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90) {
      out[o++] = c0;
      out[o++] = c1;
    } else {
      out[o++] = 88; // X
      out[o++] = 88; // X
    }
    out[o++] = 32; // space
    out[o++] = 73; // I
    out[o++] = 78; // N
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
    out[o++] = 10; // LF
  }

  i = e + 1;
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/" + outName, out.subarray(0, o));
