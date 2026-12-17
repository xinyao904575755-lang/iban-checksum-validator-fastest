// Optimized: lookup tables + direct Buffer output, no per-line strings.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const KIND = new Uint8Array(256); // 0 space, 1 digit, 2 letter, 3 other
const VAL = new Uint8Array(256);  // digit 0-9, letter 10-35
const UP = new Uint8Array(256);   // uppercased byte
for (let c = 0; c < 256; c++) {
  UP[c] = c;
  if (c === 32) KIND[c] = 0;
  else if (c >= 48 && c <= 57) { KIND[c] = 1; VAL[c] = c - 48; }
  else if (c >= 65 && c <= 90) { KIND[c] = 2; VAL[c] = c - 55; }
  else if (c >= 97 && c <= 122) { KIND[c] = 2; VAL[c] = c - 87; UP[c] = c - 32; }
  else KIND[c] = 3;
}
const POW10 = [1,10,3,30,9,90,27,76,81]; // 10^d mod 97 for d=0..8
const inPath = process.argv[2], outPath = process.argv[3];
let inF = inPath, outF = outPath;
if (!inF) {
  const f = readdirSync('/input');
  inF = '/input/' + f[0];
  outF = '/output/' + f[0].replace(/\.in$/, '.out');
}
const data = readFileSync(inF);
let out = Buffer.allocUnsafe(data.length + 1024);
let op = 0;
function ensure(n) {
  if (op + n > out.length) {
    const nb = Buffer.allocUnsafe(out.length * 2 + n);
    out.copy(nb, 0, 0, op); out = nb;
  }
}
let i = 0; const N = data.length;
while (i < N) {
  let j = data.indexOf(10, i); if (j < 0) j = N;
  let c0 = 0, c1 = 0, c2 = 0, c3 = 0, n = 0, bad = 0, rs = 0, rf = 0, df = 0;
  for (let k = i; k < j; k++) {
    const b = data[k];
    const t = KIND[b];
    if (t === 0) continue;
    const p = n++;
    const u = UP[b];
    if (p === 0) c0 = u; else if (p === 1) c1 = u; else if (p === 2) c2 = u; else if (p === 3) c3 = u;
    if (t === 3) { bad = 1; continue; }
    const v = VAL[b];
    if (p < 4) {
      if (t === 1) { rf = rf * 10 + v; df += 1; }
      else { rf = rf * 100 + v; df += 2; }
      if (rf >= 1e7) rf %= 97;
    } else {
      if (t === 1) rs = rs * 10 + v; else rs = rs * 100 + v;
      if (rs >= 1e7) rs %= 97;
    }
  }
  const ccOK = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  let ok = bad === 0 && n >= 15 && n <= 34 && ccOK && c2 >= 48 && c2 <= 57 && c3 >= 48 && c3 <= 57;
  if (ok) ok = ((rs * POW10[df] + rf) % 97) === 1;
  ensure(11);
  if (ccOK) { out[op++] = c0; out[op++] = c1; }
  else { out[op++] = 88; out[op++] = 88; }
  out[op++] = 32;
  if (ok) { out[op++] = 86; out[op++] = 65; out[op++] = 76; out[op++] = 73; out[op++] = 68; }
  else { out[op++] = 73; out[op++] = 78; out[op++] = 86; out[op++] = 65; out[op++] = 76; out[op++] = 73; out[op++] = 68; }
  out[op++] = 10;
  i = j + 1;
}
writeFileSync(outF, out.subarray(0, op));
